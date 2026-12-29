# Configuração dos modelos e vozes por agente

O runtime aceita provider/modelo individuais por variável de ambiente. O endpoint autenticado /api/agents devolve somente dados públicos e nunca valores de chaves.

## Segredos
Execute no diretório do projeto Firebase:

- firebase functions:secrets:set GEMINI_API_KEY
- firebase functions:secrets:set OPENAI_API_KEY
- firebase functions:secrets:set ANTHROPIC_API_KEY

Cadastre apenas os provedores que pretende usar. As chaves não devem ser adicionadas ao Git, ao frontend ou ao Firestore.

## Variáveis por agente
O prefixo de cada especialista é:

| Agente | Prefixo |
|---|---|
| Programador | AGENT_PROGRAMMER |
| Designer | AGENT_DESIGNER |
| Especialista RPG | AGENT_RPG |
| Investigador de bugs | AGENT_BUGS |
| QA | AGENT_QA |
| Engenheiro de dados | AGENT_DATA |
| Analista de inteligência | AGENT_ANALYST |
| Especialista em segurança | AGENT_SECURITY |
| Diretor criativo | AGENT_CREATIVE |
| Monitor | AGENT_MONITOR |
| Diretor Supremo | AGENT_DIRECTOR |

Para cada prefixo, configurar opcionalmente:
- _PROVIDER: gemini, openai ou anthropic.
- _MODEL: identificador de modelo suportado pela conta.
- _TEMPERATURE: valor numérico.
- _MAX_OUTPUT_TOKENS: limite de saída.
- _TIMEOUT_MS: timeout em milissegundos.
- _MONTHLY_BUDGET_USD: teto de orçamento planejado.

Exemplo de configuração não secreta em arquivo dotenv local do projeto:
AGENT_PROGRAMMER_PROVIDER=openai
AGENT_PROGRAMMER_MODEL=SEU_MODELO_VALIDADO
AGENT_DESIGNER_PROVIDER=anthropic
AGENT_DESIGNER_MODEL=SEU_MODELO_VALIDADO
AGENT_RPG_PROVIDER=gemini
AGENT_RPG_MODEL=SEU_MODELO_VALIDADO

Não copie identificadores de exemplo sem confirmar que o modelo está disponível na conta. As variáveis dotenv do projeto devem permanecer fora do Git.

## Perfis vocais únicos
Cada agente possui um perfil interno estável. Para ativar um provedor TTS no futuro, configurar:
- VOICE_<AGENTE>_PROVIDER
- VOICE_<AGENTE>_ID
- VOICE_<AGENTE>_LANGUAGE (padrão pt-BR)

Agentes: PROGRAMMER, DESIGNER, RPG, BUGS, QA, DATA, ANALYST, SECURITY, CREATIVE, MONITOR e DIRECTOR.

Essas variáveis apenas identificam a configuração planejada. A geração de áudio, STT, TTS, WebRTC e mixagem ainda não estão implementados; não marque voz como conectada até integrar e testar o provedor.

## Publicação
Depois de configurar secrets e dotenv no ambiente correto:
1. Instalar dependências em functions.
2. Executar npm test e npm run check.
3. Publicar somente functions: firebase deploy --only functions.
4. Testar /health e /api/agents com Firebase ID token.
5. Executar tarefa pequena e conferir os provedores/modelos exibidos nos relatórios.

O painel web precisa estar autenticado no Firebase e usar a URL base da Cloud Function. Não habilite publicação automática em produção antes de validar custos, cotas e rollback.

## Ajuste pelo painel
Depois de publicar o backend e autenticar no Firebase, a tela Equipe de agentes permite escolher cada agente e salvar provider, model e temperature (0–2). Essas preferências ficam em users/{uid}/agentProfiles e sobrescrevem os defaults de ambiente somente para aquele usuário. A chave do provedor continua no Secret Manager e nunca é enviada ao navegador. O painel também indica o provedor/modelo em uso; para validar a chave e o modelo, envie uma mensagem de teste ao agente individual.
