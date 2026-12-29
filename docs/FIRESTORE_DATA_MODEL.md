# Firestore data model — AI Headquarters

Todos os documentos privados ficam sob users/{uid}. Nenhuma rota aceita uid arbitrário do cliente; o backend deriva uid do Firebase ID token.

- agentProfiles/{agentId}: preferências não secretas, provider/modelo/temperatura individual e metadados de voz.\n- agentConversations/{agentId}/messages/{messageId}: histórico individual do criador e do agente, com provider/modelo e timestamp.
- conversations/{conversationId}: tipo (direct/group/voice), participantes, timestamps e estado.
- conversations/{conversationId}/messages/{messageId}: autor, conteúdo, canal, metadados e timestamp.
- memories/{memoryId}: escopo, texto, tags, origem, confiança, criado/atualizado e expiração opcional.
- tasks/{taskId}: solicitante, agente(s), estado, prioridade, orçamento e idempotencyKey.
- proposals/{proposalId}: síntese, pareceres, riscos, estado e decisão do criador.
- toolRuns/{runId}: ferramenta permitida, argumentos redigidos, resultado e status.
- labRuns/{runId}: branch, commit, artefatos, logs e ambiente.
- testResults/{resultId}: suite, versão, status, evidências e duração.
- voiceSessions/{sessionId}: participantes, estado, preferências e consumo; não armazenar áudio bruto por padrão.
- usage/{periodId}: consumo agregado por agente/provider.
- auditLogs/{eventId}: ator, ação, recurso, resultado e timestamp.

Segredos de provedores ficam no Secret Manager, fora do Firestore. O navegador recebe apenas configuração pública redigida. Escritas sensíveis passam por Cloud Functions.
