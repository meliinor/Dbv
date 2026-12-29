// Server-side registry. Never expose secret references or provider credentials to the browser.
const AGENTS = [
  { id: "programmer", name: "Programador", role: "Implementação, refatoração e manutenção de código.", env: "AGENT_PROGRAMMER", voiceId: "dbv-voice-programmer" },
  { id: "designer", name: "Designer", role: "Interface, hierarquia visual e experiência mobile.", env: "AGENT_DESIGNER", voiceId: "dbv-voice-designer" },
  { id: "rpg-specialist", name: "Especialista RPG", role: "Regras, ficha, habilidades, transformações e equilíbrio.", env: "AGENT_RPG", voiceId: "dbv-voice-rpg" },
  { id: "bug-investigator", name: "Investigador de bugs", role: "Reprodução, evidências e causa-raiz.", env: "AGENT_BUGS", voiceId: "dbv-voice-bugs" },
  { id: "qa", name: "QA", role: "Testes automatizados, regressões e compatibilidade.", env: "AGENT_QA", voiceId: "dbv-voice-qa" },
  { id: "data-engineer", name: "Engenheiro de dados", role: "Persistência, migrações, backup e integridade.", env: "AGENT_DATA", voiceId: "dbv-voice-data" },
  { id: "intelligence-analyst", name: "Analista de inteligência", role: "Pesquisa técnica e comparação de soluções.", env: "AGENT_ANALYST", voiceId: "dbv-voice-analyst" },
  { id: "security", name: "Especialista em segurança", role: "Autenticação, autorização, ameaças e segredos.", env: "AGENT_SECURITY", voiceId: "dbv-voice-security" },
  { id: "creative-director", name: "Diretor criativo", role: "Missões, conteúdo, narrativa e sistemas.", env: "AGENT_CREATIVE", voiceId: "dbv-voice-creative" },
  { id: "monitor", name: "Monitor", role: "Saúde, custos, erros e tarefas preventivas.", env: "AGENT_MONITOR", voiceId: "dbv-voice-monitor" }
];

const DIRECTOR = {
  id: "supreme-director",
  name: "Diretor Supremo",
  role: "Orquestra os dez especialistas, arbitra divergências e controla aprovações.",
  voiceId: "dbv-voice-director"
};

const DEFAULTS = {
  provider: "gemini",
  model: "gemini-3.8-flash",
  temperature: 0.35,
  maxOutputTokens: 1800,
  timeoutMs: 90000,
  maxRetries: 1,
  monthlyBudgetUsd: 10
};

function resolveAgentConfig(agent, env = process.env) {
  const prefix = agent.env;
  return {
    ...agent,
    provider: env[prefix + "_PROVIDER"] || DEFAULTS.provider,
    model: env[prefix + "_MODEL"] || DEFAULTS.model,
    secretRef: env[prefix + "_SECRET_NAME"] || "GEMINI_API_KEY",
    temperature: Number(env[prefix + "_TEMPERATURE"] || DEFAULTS.temperature),
    maxOutputTokens: Number(env[prefix + "_MAX_OUTPUT_TOKENS"] || DEFAULTS.maxOutputTokens),
    timeoutMs: Number(env[prefix + "_TIMEOUT_MS"] || DEFAULTS.timeoutMs),
    maxRetries: Number(env[prefix + "_MAX_RETRIES"] || DEFAULTS.maxRetries),
    monthlyBudgetUsd: Number(env[prefix + "_MONTHLY_BUDGET_USD"] || DEFAULTS.monthlyBudgetUsd)
  };
}

function publicAgentProfile(agent, config) {
  return {
    id: agent.id,
    name: agent.name,
    role: agent.role,
    provider: config.provider,
    model: config.model,
    temperature: config.temperature,
    maxOutputTokens: config.maxOutputTokens,
    timeoutMs: config.timeoutMs,
    voice: { profileId: agent.voiceId, provider: null, voiceId: null, language: "pt-BR", configured: false }
  };
}

module.exports = { AGENTS, DIRECTOR, DEFAULTS, resolveAgentConfig, publicAgentProfile };
