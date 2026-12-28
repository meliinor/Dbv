const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
if (!admin.apps.length) admin.initializeApp();
const db = admin.firestore();
const GEMINI_API_KEY = defineSecret("GEMINI_API_KEY");
const MODEL = "gemini-3.8-flash";
const ORIGIN = "https://meliinor.github.io";

const AGENT_GUIDANCE = {
  "Backend — Arquitetura": "Avalie arquitetura de servidor, APIs, autenticação, banco de dados, integridade e segurança. Não proponha segredos no navegador.",
  "Frontend — Interface": "Avalie interface, fluxo, acessibilidade, responsividade e uso em celular. Preserve o RPG textual.",
  "Lógica de Programação": "Avalie algoritmos, estados, validações, consistência e casos extremos.",
  "Lógica de RPG": "Avalie progressão, atributos, combate, habilidades, transformações e equilíbrio sem inventar regras.",
  "Regras do Criador": "Audite cada requisito contra as regras fornecidas. Aponte violações e conflitos; as regras do criador prevalecem.",
  "Design": "Avalie hierarquia visual, legibilidade, identidade e consistência de componentes.",
  "Computação": "Avalie desempenho, compatibilidade, armazenamento, arquitetura e riscos técnicos.",
  "Programação": "Proponha implementação concreta, modular, testável e sustentável.",
  "Frontend — Revisão": "Faça revisão crítica independente de UX, mobile, acessibilidade e possíveis regressões.",
  "Backend — Revisão": "Faça revisão crítica independente de segurança, permissões, persistência, validação e abuso."
};

function cors(req, res) {
  const origin = req.headers.origin;
  if (origin === ORIGIN || origin === "http://localhost:5000" || origin === "http://127.0.0.1:5000") {
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Vary", "Origin");
  }
  res.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
}

async function gemini(prompt, apiKey) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: "Você é um especialista técnico do projeto Dragon Ball Versus, um RPG exclusivamente textual. Seja objetivo, rigoroso e nunca invente regras do criador. Diferencie fatos, suposições e sugestões." }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.35, maxOutputTokens: 1800 }
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || `Gemini HTTP ${response.status}`);
  return data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("\n") || "Sem resposta textual.";
}

exports.api = onRequest({
  region: "southamerica-east1",
  secrets: [GEMINI_API_KEY],
  timeoutSeconds: 300,
  memory: "1GiB",
  maxInstances: 3
}, async (req, res) => {
  cors(req, res);
  if (req.method === "OPTIONS") return res.status(204).send("");
  if (req.method === "GET" && req.path === "/health") return res.status(200).json({ status: "online", model: MODEL, agents: 10 });
  if (req.method !== "POST" || req.path !== "/api/agent-work") return res.status(404).json({ error: "Rota não encontrada." });

  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) return res.status(401).json({ error: "Faça login para usar a equipe." });
    const decoded = await admin.auth().verifyIdToken(authHeader.slice(7));
    const uid = decoded.uid;
    const quotaRef = db.collection("agentUsage").doc(uid);
    await db.runTransaction(async tx => {
      const snap = await tx.get(quotaRef);
      const now = Date.now();
      const previous = snap.exists ? snap.data() : {};
      const windowStart = previous.windowStart || now;
      const count = now - windowStart > 60 * 60 * 1000 ? 0 : (previous.count || 0);
      if (count >= 12) throw new Error("Limite de 12 análises por hora atingido. Tente novamente mais tarde.");
      tx.set(quotaRef, { windowStart: count === 0 ? now : windowStart, count: count + 1, updatedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    });

    const body = req.body || {};
    const task = String(body.task || "").slice(0, 3000);
    const details = String(body.details || "").slice(0, 12000);
    if (!task || !details) return res.status(400).json({ error: "Informe a tarefa e os detalhes." });
    const rules = Array.isArray(body.rules) ? body.rules.slice(0, 40).map(x => String(x).slice(0, 1200)) : [];
    const character = body.character && typeof body.character === "object" ? JSON.stringify(body.character).slice(0, 5000) : "{}";
    const agentResults = await Promise.all(Object.entries(AGENT_GUIDANCE).map(async ([name, guidance]) => {
      try {
        const result = await gemini(`TAREFA: ${task}\nDETALHES: ${details}\nFICHA: ${character}\nREGRAS OBRIGATÓRIAS:\n${rules.map((r,i)=>`${i+1}. ${r}`).join("\n")}\nSUA FUNÇÃO: ${guidance}\nEntregue: diagnóstico, riscos, proposta concreta e pontos que precisam de decisão do criador. Não execute nem declare nada aprovado.`, GEMINI_API_KEY.value());
        return { agent: name, status: "concluído", report: result };
      } catch (error) {
        return { agent: name, status: "falhou", report: error.message };
      }
    }));
    const failed = agentResults.filter(a => a.status !== "concluído");
    const synthesis = await gemini(`Você é o CHEFE DE ORQUESTRA do Dragon Ball Versus. Consolide os relatórios de dez agentes. Não implemente nada, não aprove nada e não invente fatos. Se houver conflito, explique e dê prioridade às regras explícitas do criador.\nTAREFA: ${task}\nDETALHES: ${details}\nRELATÓRIOS:\n${agentResults.map(a=>`AGENTE: ${a.agent} [${a.status}]\n${a.report}`).join("\n\n")}\nProduza uma proposta clara com: resumo, plano de implementação, arquivos/módulos afetados, riscos, testes necessários, divergências e perguntas ao criador. Termine explicitando que aguarda aprovação do usuário.`, GEMINI_API_KEY.value());

    const proposal = {
      uid, task, details, model: MODEL, agentResults, synthesis,
      status: "Pendente de aprovação",
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };
    const ref = await db.collection("users").doc(uid).collection("proposals").add(proposal);
    return res.status(200).json({ proposal: synthesis, proposalId: ref.id, agentResults, model: MODEL, failedAgents: failed.map(a => a.agent) });
  } catch (error) {
    const status = error.message.includes("Limite de") ? 429 : (error.code === "auth/id-token-expired" || error.code === "auth/argument-error" ? 401 : 500);
    console.error("agent-work failed", error);
    return res.status(status).json({ error: status === 500 ? "Falha ao processar a equipe. Confira os logs do Firebase Functions." : error.message });
  }
});