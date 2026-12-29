const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const { AGENTS, DIRECTOR, resolveAgentConfig, publicAgentProfile } = require("./agent-config");

if (!admin.apps.length) admin.initializeApp();
const db = admin.firestore();
const SECRETS = {
  GEMINI_API_KEY: defineSecret("GEMINI_API_KEY"),
  OPENAI_API_KEY: defineSecret("OPENAI_API_KEY"),
  ANTHROPIC_API_KEY: defineSecret("ANTHROPIC_API_KEY")
};
const ORIGIN = "https://meliinor.github.io";
const DIRECTOR_ENV = "AGENT_DIRECTOR";
const GUIDANCE = {
  programmer: "Implemente soluções pequenas, modulares e testáveis. Identifique arquivos e critérios de aceite.",
  designer: "Avalie hierarquia visual, acessibilidade, responsividade e experiência mobile.",
  "rpg-specialist": "Audite regras, ficha, atributos, habilidades, transformações e equilíbrio. Não invente regras.",
  "bug-investigator": "Reproduza o problema, encontre causa-raiz e apresente evidências antes de sugerir correção.",
  qa: "Defina testes unitários, integração, regressão e compatibilidade. Procure casos extremos.",
  "data-engineer": "Avalie persistência, migrações, integridade, backups e recuperação.",
  "intelligence-analyst": "Pesquise alternativas técnicas, compare trade-offs e separe fatos de hipóteses.",
  security: "Procure falhas de autenticação, autorização, exposição de segredos, abuso e validação.",
  "creative-director": "Proponha experiências, missões e sistemas coerentes com a identidade Dragon Ball Versus.",
  monitor: "Avalie saúde, falhas, custos, limites e alertas operacionais."
};
const PROVIDER_SECRET = { gemini: "GEMINI_API_KEY", openai: "OPENAI_API_KEY", anthropic: "ANTHROPIC_API_KEY" };

function providerIsReady(provider) {
  try { return Boolean(providerKey(provider)); } catch { return false; }
}

function cors(req, res) {
  const origin = req.headers.origin;
  if (origin === ORIGIN || origin === "http://localhost:5000" || origin === "http://127.0.0.1:5000") {
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Vary", "Origin");
  }
  res.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
}

function providerKey(provider) {
  const secretName = PROVIDER_SECRET[provider];
  if (!secretName || !SECRETS[secretName]) throw new Error("Provedor não suportado: " + provider);
  const key = SECRETS[secretName].value();
  if (!key) throw new Error("Credencial ausente para o provedor " + provider + ".");
  return key;
}

async function callGemini(config, system, prompt) {
  const url = "https://generativelanguage.googleapis.com/v1beta/models/" +
    encodeURIComponent(config.model) + ":generateContent?key=" + encodeURIComponent(providerKey("gemini"));
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(config.timeoutMs),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: config.temperature, maxOutputTokens: config.maxOutputTokens }
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "Gemini HTTP " + response.status);
  return {
    text: data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("\n") || "Sem resposta textual.",
    usage: data.usageMetadata || null
  };
}

async function callOpenAI(config, system, prompt) {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + providerKey("openai") },
    signal: AbortSignal.timeout(config.timeoutMs),
    body: JSON.stringify({
      model: config.model,
      temperature: config.temperature,
      max_tokens: config.maxOutputTokens,
      messages: [{ role: "system", content: system }, { role: "user", content: prompt }]
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "OpenAI HTTP " + response.status);
  return { text: data.choices?.[0]?.message?.content || "Sem resposta textual.", usage: data.usage || null };
}

async function callAnthropic(config, system, prompt) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": providerKey("anthropic"),
      "anthropic-version": "2023-06-01"
    },
    signal: AbortSignal.timeout(config.timeoutMs),
    body: JSON.stringify({
      model: config.model,
      max_tokens: config.maxOutputTokens,
      temperature: config.temperature,
      system,
      messages: [{ role: "user", content: prompt }]
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "Anthropic HTTP " + response.status);
  return { text: data.content?.filter(p => p.type === "text").map(p => p.text).join("\n") || "Sem resposta textual.", usage: data.usage || null };
}

async function generate(config, system, prompt) {
  if (config.provider === "gemini") return callGemini(config, system, prompt);
  if (config.provider === "openai") return callOpenAI(config, system, prompt);
  if (config.provider === "anthropic") return callAnthropic(config, system, prompt);
  throw new Error("Provider não implementado: " + config.provider);
}

const SYSTEM = "Você integra a equipe técnica do Dragon Ball Versus, um RPG exclusivamente textual. Seja objetivo e rigoroso. Nunca invente regras do criador. Diferencie fatos, hipóteses e sugestões.";

async function getAgentConfig(uid, agent) {
  const base = resolveAgentConfig(agent);
  const snapshot = await db.collection("users").doc(uid).collection("agentProfiles").doc(agent.id).get();
  if (!snapshot.exists) return base;
  const saved = snapshot.data();
  const providers = ["gemini", "openai", "anthropic"];
  const provider = providers.includes(saved.provider) ? saved.provider : base.provider;
  const model = typeof saved.model === "string" && saved.model.trim() ? saved.model.trim().slice(0, 120) : base.model;
  const temperature = Number.isFinite(Number(saved.temperature)) && Number(saved.temperature) >= 0 && Number(saved.temperature) <= 2 ? Number(saved.temperature) : base.temperature;
  return { ...base, provider, model, temperature };
}

async function loadAgentMemories(uid, agentId) {
  const snapshot = await db.collection("users").doc(uid).collection("memories").orderBy("createdAt", "desc").limit(100).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    .filter(memory => memory.scope === "shared" || memory.agentId === agentId)
    .slice(0, 30)
    .map(memory => "[" + memory.title + "] " + memory.content)
    .join("\n")
    .slice(0, 9000);
}

async function runAgent(agent, uid) {
  const config = await getAgentConfig(uid, agent);
  const prompt = "TAREFA: " + agent.task + "\nDETALHES: " + agent.details +
    "\nFICHA: " + agent.character + "\nREGRAS OBRIGATÓRIAS:\n" +
    agent.rules.map((r, i) => (i + 1) + ". " + r).join("\n") +
    "\nMEMÓRIA PERSISTENTE AUTORIZADA:\n" + (agent.memories || "Nenhuma memória cadastrada.") +
    "\nSUA FUNÇÃO: " + GUIDANCE[agent.id] +
    "\nEntregue diagnóstico, riscos, proposta concreta e decisões pendentes. Não execute nem declare nada aprovado.";
  const result = await generate(config, SYSTEM, prompt);
  return {
    agent: agent.name,
    agentId: agent.id,
    provider: config.provider,
    model: config.model,
    status: "concluído",
    report: result.text,
    usage: result.usage
  };
}

async function authenticate(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    const error = new Error("Faça login para usar a equipe.");
    error.status = 401;
    throw error;
  }
  try {
    return await admin.auth().verifyIdToken(header.slice(7));
  } catch {
    const error = new Error("Sessão inválida ou expirada. Entre novamente.");
    error.status = 401;
    throw error;
  }
}

async function consumeQuota(uid) {
  const ref = db.collection("agentUsage").doc(uid);
  await db.runTransaction(async tx => {
    const snap = await tx.get(ref);
    const now = Date.now();
    const previous = snap.exists ? snap.data() : {};
    const start = previous.windowStart || now;
    const count = now - start > 3600000 ? 0 : (previous.count || 0);
    if (count >= 12) {
      const error = new Error("Limite de 12 tarefas por hora atingido. Tente novamente mais tarde.");
      error.status = 429;
      throw error;
    }
    tx.set(ref, {
      windowStart: count === 0 ? now : start,
      count: count + 1,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  });
}

exports.api = onRequest({
  region: "southamerica-east1",
  secrets: Object.values(SECRETS),
  timeoutSeconds: 300,
  memory: "1GiB",
  maxInstances: 3
}, async (req, res) => {
  cors(req, res);
  if (req.method === "OPTIONS") return res.status(204).send("");

  if (req.method === "GET" && req.path === "/health") {
    return res.status(200).json({ status: "online", architecture: "independent-agent-runtime", agents: AGENTS.length, director: true });
  }

  try {
    const decoded = await authenticate(req);
    if (req.method === "GET" && req.path === "/api/agents") {
      const profiles = await Promise.all(AGENTS.map(async agent => {
        const config = await getAgentConfig(decoded.uid, agent);
        return { ...publicAgentProfile(agent, config), providerReady: providerIsReady(config.provider) };
      }));
      const director = { ...DIRECTOR, env: DIRECTOR_ENV };
      const directorConfig = await getAgentConfig(decoded.uid, director);
      profiles.push({ ...publicAgentProfile(DIRECTOR, directorConfig), providerReady: providerIsReady(directorConfig.provider) });
      return res.status(200).json({ agents: profiles });
    }

    if (req.method === "POST" && req.path === "/api/agent-config") {
      const body = req.body || {};
      const agentId = String(body.agentId || "").trim();
      const agent = agentId === DIRECTOR.id ? { ...DIRECTOR, env: DIRECTOR_ENV } : AGENTS.find(item => item.id === agentId);
      const provider = String(body.provider || "").trim();
      const model = String(body.model || "").trim().slice(0, 120);
      const temperature = Number(body.temperature);
      if (!agent || !["gemini", "openai", "anthropic"].includes(provider) || !model || !Number.isFinite(temperature) || temperature < 0 || temperature > 2) {
        return res.status(400).json({ error: "Configuração inválida. Confira agente, provedor, modelo e temperatura entre 0 e 2." });
      }
      await db.collection("users").doc(decoded.uid).collection("agentProfiles").doc(agentId).set({
        provider, model, temperature, updatedAt: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
      return res.status(200).json({ saved: true, agentId, provider, model, temperature });
    }

    if (req.method === "GET" && req.path === "/api/memories") {
      const snapshot = await db.collection("users").doc(decoded.uid).collection("memories").orderBy("createdAt", "desc").limit(100).get();
      return res.status(200).json({ memories: snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) });
    }

    if (req.method === "POST" && req.path === "/api/memories") {
      const body = req.body || {};
      const agentId = String(body.agentId || "shared").trim();
      const validAgent = agentId === "shared" || agentId === DIRECTOR.id || AGENTS.some(item => item.id === agentId);
      const title = String(body.title || "").trim().slice(0, 120);
      const content = String(body.content || "").trim().slice(0, 5000);
      if (!validAgent || !title || !content) return res.status(400).json({ error: "Informe um agente válido, título e conteúdo." });
      const ref = await db.collection("users").doc(decoded.uid).collection("memories").add({
        agentId: agentId === "shared" ? null : agentId,
        scope: agentId === "shared" ? "shared" : "agent",
        title, content, source: "creator", createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      return res.status(201).json({ memory: { id: ref.id, agentId: agentId === "shared" ? null : agentId, scope: agentId === "shared" ? "shared" : "agent", title, content } });
    }

    if (req.method === "DELETE" && req.path.startsWith("/api/memories/")) {
      const memoryId = req.path.slice("/api/memories/".length);
      if (!/^[A-Za-z0-9_-]{8,150}$/.test(memoryId)) return res.status(400).json({ error: "Identificador de memória inválido." });
      const ref = db.collection("users").doc(decoded.uid).collection("memories").doc(memoryId);
      const snap = await ref.get();
      if (!snap.exists) return res.status(404).json({ error: "Memória não encontrada." });
      await ref.delete();
      return res.status(200).json({ deleted: true, id: memoryId });
    }

    if (req.method === "GET" && req.path === "/api/proposals") {
      const snapshot = await db.collection("users").doc(decoded.uid).collection("proposals").orderBy("createdAt", "desc").limit(50).get();
      const proposals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      return res.status(200).json({ proposals });
    }

    if (req.method === "POST" && req.path === "/api/proposal-decision") {
      const body = req.body || {};
      const proposalId = String(body.proposalId || "").trim();
      const decision = String(body.decision || "").trim();
      const comment = String(body.comment || "").trim().slice(0, 2000);
      const allowed = ["Aprovada", "Rejeitada", "Revisão solicitada"];
      if (!proposalId || !/^[A-Za-z0-9_-]{8,150}$/.test(proposalId) || !allowed.includes(decision)) {
        return res.status(400).json({ error: "Decisão ou identificador de proposta inválido." });
      }
      const ref = db.collection("users").doc(decoded.uid).collection("proposals").doc(proposalId);
      const result = await db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        if (!snap.exists) {
          const error = new Error("Proposta não encontrada.");
          error.status = 404;
          throw error;
        }
        if (snap.data().status !== "Pendente de aprovação") {
          const error = new Error("Esta proposta já recebeu uma decisão.");
          error.status = 409;
          throw error;
        }
        const update = {
          status: decision,
          decisionComment: comment,
          decidedAt: admin.firestore.FieldValue.serverTimestamp(),
          decidedBy: decoded.uid
        };
        tx.update(ref, update);
        return { id: proposalId, status: decision, decisionComment: comment };
      });
      return res.status(200).json({ proposal: result });
    }

    if (req.method === "GET" && req.path === "/api/agent-chat") {
      const agentId = String(req.query.agentId || "").trim();
      const validAgent = agentId === DIRECTOR.id || AGENTS.some(item => item.id === agentId);
      if (!validAgent) return res.status(400).json({ error: "Agente inválido." });
      const snapshot = await db.collection("users").doc(decoded.uid).collection("agentConversations").doc(agentId).collection("messages").orderBy("createdAt", "desc").limit(40).get();
      const messages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).reverse();
      return res.status(200).json({ agentId, messages });
    }

    if (req.method === "POST" && req.path === "/api/agent-chat") {
      const body = req.body || {};
      const agentId = String(body.agentId || "").trim();
      const agent = agentId === DIRECTOR.id ? DIRECTOR : AGENTS.find(item => item.id === agentId);
      const task = String(body.task || "").trim().slice(0, 3000);
      const details = String(body.details || "").trim().slice(0, 10000);
      if (!agent || !task) return res.status(400).json({ error: "Selecione um agente válido e informe a mensagem." });
      await consumeQuota(decoded.uid);
      const memories = await loadAgentMemories(decoded.uid, agentId);
      const config = await getAgentConfig(decoded.uid, { ...agent, env: agent.env || DIRECTOR_ENV });
      const guidance = GUIDANCE[agent.id] || "Coordene os especialistas, faça perguntas quando faltar contexto e respeite as decisões do criador.";
      const result = await generate(config, SYSTEM + " Você é " + agent.name + ". " + guidance + " Esta é uma conversa individual; não fale em nome dos outros agentes.\nMEMÓRIA PERSISTENTE AUTORIZADA:\n" + (memories || "Nenhuma memória cadastrada."), "MENSAGEM DO CRIADOR: " + task + "\nCONTEXTO ADICIONAL: " + details);
      const messages = db.collection("users").doc(decoded.uid).collection("agentConversations").doc(agentId).collection("messages");
      const now = admin.firestore.FieldValue.serverTimestamp();
      await messages.add({ role: "user", content: task, createdAt: now });
      await messages.add({ role: "agent", content: result.text, provider: config.provider, model: config.model, usage: result.usage, createdAt: now });
      return res.status(200).json({ agentId, agent: agent.name, provider: config.provider, model: config.model, reply: result.text, usage: result.usage });
    }

    if (req.method !== "POST" || req.path !== "/api/agent-work") {
      return res.status(404).json({ error: "Rota não encontrada." });
    }

    const body = req.body || {};
    const task = String(body.task || "").trim().slice(0, 3000);
    const details = String(body.details || "").trim().slice(0, 12000);
    if (!task || !details) return res.status(400).json({ error: "Informe a tarefa e os detalhes." });

    await consumeQuota(decoded.uid);
    const rules = Array.isArray(body.rules) ? body.rules.slice(0, 40).map(x => String(x).slice(0, 1200)) : [];
    const character = body.character && typeof body.character === "object" ? JSON.stringify(body.character).slice(0, 5000) : "{}";
    const taskContext = { task, details, rules, character };
    const settled = await Promise.allSettled(AGENTS.map(async agent => runAgent({ ...agent, ...taskContext, memories: await loadAgentMemories(decoded.uid, agent.id) }, decoded.uid)));
    const agentResults = settled.map((item, index) => item.status === "fulfilled"
      ? item.value
      : {
          agent: AGENTS[index].name,
          agentId: AGENTS[index].id,
          provider: resolveAgentConfig(AGENTS[index]).provider,
          model: resolveAgentConfig(AGENTS[index]).model,
          status: "falhou",
          report: item.reason?.message || "Falha desconhecida",
          usage: null
        });

    const directorConfig = await getAgentConfig(decoded.uid, { ...DIRECTOR, env: DIRECTOR_ENV });
    const directorPrompt = "Você é o DIRETOR SUPREMO do Dragon Ball Versus. Consolide os relatórios disponíveis. Não implemente, não aprove e não invente fatos. Informe quais agentes falharam. Priorize regras explícitas do criador.\nTAREFA: " +
      task + "\nDETALHES: " + details + "\nRELATÓRIOS:\n" +
      agentResults.map(a => "AGENTE: " + a.agent + " [" + a.status + "]\n" + a.report).join("\n\n") +
      "\nProduza resumo, plano, módulos afetados, riscos, testes, divergências e decisões pendentes. Termine dizendo que aguarda a decisão do criador.";
    const directorResult = await generate(directorConfig, SYSTEM + " Sua responsabilidade é governança, arbitragem e síntese.", directorPrompt);

    const proposal = {
      uid: decoded.uid,
      task,
      details,
      director: { provider: directorConfig.provider, model: directorConfig.model, report: directorResult.text, usage: directorResult.usage },
      agentResults,
      status: "Pendente de aprovação",
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };
    const ref = await db.collection("users").doc(decoded.uid).collection("proposals").add(proposal);
    return res.status(200).json({
      proposal: directorResult.text,
      proposalId: ref.id,
      agentResults,
      director: proposal.director,
      failedAgents: agentResults.filter(a => a.status !== "concluído").map(a => a.agent)
    });
  } catch (error) {
    const status = error.status || 500;
    console.error("DBV AI request failed", { status, message: error.message });
    return res.status(status).json({
      error: status >= 500 ? "Falha ao processar a equipe. Confira os logs do Firebase Functions." : error.message
    });
  }
});
