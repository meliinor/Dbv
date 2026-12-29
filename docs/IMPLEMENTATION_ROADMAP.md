# DBV AI Headquarters — Plano de implementação

## Fase 0 — Auditoria e proteção
- [x] Confirmar branch principal e permissões.
- [x] Auditar estrutura, instruções dos agentes, frontend, Cloud Function e Pages.
- [x] Identificar o que existe e o que ainda falta.
- [x] Criar testes de caracterização do registry e validar sintaxe do frontend/backend no CI.\n- [ ] Criar testes de caracterização do RPG Studio e backup antes de refatorar.
- [ ] Confirmar faturamento Firebase antes de ativar serviços pagos.

## Progresso da branch ai-hq-foundation\n- Painel de perfis dos onze agentes conectado ao endpoint autenticado.\n- Conversa individual com qualquer especialista ou Diretor Supremo, usando seu provider/modelo individual e histórico persistido.\n- Configuração de provider, modelo e temperatura por agente, salva por usuário no Firestore.\n- Memória permanente compartilhada ou privada por agente, gerenciada pelo criador e injetada em tarefas futuras.\n- Caixa de propostas sincronizada com Firestore, com decisão persistente de aprovar, rejeitar ou pedir revisão.\n- CI valida sintaxe do frontend e backend e executa testes do registry.\n- O histórico individual e a memória curada já estão persistidos; ainda não há memória automática extraída de conversas nem execução de código aprovada.\n\n## Fase 1 — Fundação do Headquarters
Separar navegação RPG / AI Headquarters; criar registry dos dez agentes + Diretor; perfis individuais, estado, provider/modelo, limites e ferramentas; APIs autenticadas; persistência e auditoria.
Critério: painel mobile lista os onze perfis e permite editar preferências sem quebrar cenas/fichas.

## Fase 2 — Runtime de inteligência independente
Implementar adaptadores de provedores; resolver modelo e segredo por agente no servidor; teste de conexão por agente; tarefas paralelas com timeout e isolamento de falhas; síntese somente dos relatórios recebidos.
Critério: dois agentes em provedores/modelos diferentes concluem a mesma tarefa e exibem consumo separado.

## Fase 3 — Memória
Memória individual, compartilhada e técnica; busca por usuário e escopo; edição, exclusão, exportação e origem; curadoria antes de tornar conteúdo permanente.
Critério: agente recupera contexto correto sem acessar memória privada de outro usuário.

## Fase 4 — Voice Room
Escolher provedores STT/TTS; associar voz exclusiva a cada agente; sessão WebRTC, canais separados e mixer; legendas, volume, mute, push-to-talk, prioridade do usuário e dois falantes simultâneos; scheduler com cooldown, limite de turnos e orçamento.
Critério: conversa bidirecional estável no celular, com vozes consistentes e sem sobreposição ininteligível.

## Fase 5 — Laboratório
Runner efêmero sem segredos de produção; tarefas, logs, artefatos e comparação; testes unitários, integração, UI e regressão; revisão cruzada.
Critério: experimento não afeta produção e pode ser descartado ou revertido.

## Fase 6 — GitHub e publicação
Integração com permissões mínimas; branches, commits e PRs com evidências; aprovação para merge/deploy; monitoramento de Actions e Pages.
Critério: PR automático em branch isolada; produção somente conforme política de aprovação.

## Fase 7 — Autonomia contínua
Monitoramento agendado/event-driven; detecção de bugs e propostas sem loop infinito; orçamento por agente e teto global; alertas, pausa geral e janela silenciosa.
Critério: operação limitada, auditável, pausável e com custos controlados.

## Dependências externas
Firebase Authentication, Firestore e Cloud Functions; plano Blaze e faturamento revisado para Cloud Functions; chaves e limites dos provedores de modelos; provedor STT/TTS e voice IDs pt-BR; permissões GitHub e secrets de deploy; ambiente de laboratório.

## Regra de entrega
Cada fase termina com build/testes, relatório de alterações, limitações e instruções de ativação. Não declarar funcionalidade concluída enquanto credenciais, deploy ou teste real estiverem pendentes.
