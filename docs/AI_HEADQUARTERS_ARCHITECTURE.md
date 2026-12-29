# DBV AI Headquarters — Arquitetura técnica

## Decisões confirmadas
- 10 agentes especialistas + Diretor Supremo.
- Inteligência independent: provider, modelo, parâmetros, limites e memória por agente.
- Vozes unique: identidade vocal exclusiva por agente, com provider e voice ID configuráveis.
- Voice Room natural: qualquer agente pode iniciar conversa quando houver motivo relevante; conversas simultâneas com mixer e limite de inteligibilidade.
- O criador mantém autoridade final sobre produção, exclusão de dados e segredos.
- Preservar o RPG textual e seus dados; a central de IA é um módulo adicional.

## Estado atual auditado
A branch main contém aplicação estática HTML/CSS/JavaScript, Firebase Authentication, Firestore e Cloud Function Node.js 22. A função atual usa o mesmo modelo Gemini para os dez especialistas e para a síntese do Chefe. Ainda não há runtime multi-provider, TTS, WebRTC, painel de memória ou laboratório isolado. Firebase e o segredo Gemini dependem de ativação pelo proprietário.

## Arquitetura-alvo
Web App mobile-first
- RPG Studio existente
- AI Headquarters: Command Center, Agent Console, Voice Room, Memory Explorer, Proposal Inbox, Lab, GitHub Monitor

Backend autenticado (Cloud Functions)
- Orchestrator / Diretor Supremo
- Agent Runtime: contexto isolado por agente
- Provider Adapters: Gemini, OpenAI-compatible e outros
- Voice Gateway: STT, TTS e WebRTC
- Memory Service
- Proposal & Approval Service
- Lab Runner isolado
- Audit, Usage e Rate Limits

Persistência inicial: Firestore, Storage e Secret Manager.

## Papéis dos agentes
1. Programador: implementação, refatoração e manutenção.
2. Designer: interface, hierarquia visual e experiência mobile.
3. Especialista RPG: regras, ficha, habilidades, transformações e equilíbrio.
4. Investigador de bugs: reprodução, causa-raiz e evidências.
5. QA: testes automatizados, regressões e compatibilidade.
6. Engenheiro de dados: persistência, migrações, backup e integridade.
7. Analista de inteligência: pesquisa técnica e comparação de soluções.
8. Especialista em segurança: autenticação, autorização, ameaças e segredos.
9. Diretor criativo: missões, conteúdo, narrativa e sistemas.
10. Monitor: saúde, custos, erros e tarefas preventivas.
11. Diretor Supremo: delegação, síntese, arbitragem e governança.

## Contrato de agente
Cada agente possui id estável, papel, instruções, provider, model, parâmetros, secretRef, orçamento, timeout, ferramentas permitidas, memória privada, memória compartilhada autorizada e perfil vocal. Nenhuma chave privada vai ao browser, Firestore público ou logs.

## Independência real
O runtime resolve provider/modelo individual no servidor. Adaptadores implementam generate, health e usage. Falha de um agente não cancela os demais. O Diretor recebe relatórios parciais e nunca inventa pareceres ausentes.

## Voice Room
- Um canal de áudio por agente e canal separado do usuário.
- Perfil vocal exclusivo por agente: provider, voiceId, idioma e estilo.
- STT para entrada, gestor de turnos, TTS por canal e mixer de saída.
- Todos podem iniciar conversa apenas em eventos relevantes, com cooldown, deduplicação, limite de turnos, orçamento e modo silencioso.
- Dois falantes simultâneos como padrão inicial, com ducking e prioridade da fala do usuário.
- Legendas, mute, volume individual, push-to-talk e botão de encerrar sala.
- Personalidades e reações são simulações de comportamento, não consciência ou sentimentos reais.

## Memória e dados
Coleções por usuário: agentProfiles, conversations, messages, memories, tasks, proposals, toolRuns, labRuns, testResults, voiceSessions, usage e auditLogs. Acesso sempre sob users/{uid}/ e validação server-side. Memória registra escopo, origem, confiança, data, expiração opcional e trilha de edição. Conversa temporária não vira fato permanente automaticamente.

## Laboratório e GitHub
- Produção, desenvolvimento e laboratório separados.
- Cada tarefa de código usa branch isolada.
- Execução de código somente em ambiente efêmero sem credenciais de produção.
- Testes e revisão cruzada antes de PR.
- Merge/publicação requer política explícita de aprovação.
- Backups e rollback antes de migrações destrutivas.
- Auditoria registra ator, ação, recursos, resultado e timestamp.

## Segurança
Firebase ID token validado em toda rota privada; rate limit e orçamento por usuário/agente/provider; segredos via Secret Manager; allowlist de ferramentas; validação de schema; timeouts, retries limitados, circuit breaker e idempotency keys; logs sem prompts sensíveis ou tokens; retenção e exportação configuráveis.

## Migração
1. Manter RPG Studio e formato de backup.
2. Adicionar AI Headquarters em módulos isolados.
3. Migrar a equipe atual para registry compatível.
4. Ativar providers e vozes individualmente, conforme credenciais e testes.
5. Introduzir memória avançada, voz e laboratório em fases.
