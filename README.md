# Dragon Ball Versus — Text RPG Studio 2.0

Nova base do RPG textual Dragon Ball Versus, separada do aplicativo anterior.

## Módulos
- Dashboard responsivo, pensado para celular.
- Ficha de personagem com atributos editáveis.
- Cenas com salvamento sem sobrescrever cenas anteriores.
- Habilidades em categorias separadas: raça, personalizadas e títulos.
- Transformações com multiplicadores, requisitos e efeitos.
- Missões: temporada, diárias, história e treinamento.
- Regras editáveis, com regras-base recuperadas das instruções do criador.
- Dez agentes especialistas e Chefe de Orquestra.
- Propostas com aprovação, rejeição e solicitação de revisão.
- Histórico, exportação e importação de backup JSON.
- Firebase Auth + Firestore para sincronização opcional.
- Cloud Function autenticada para orquestração Gemini; chave guardada no Secret Manager.

## Regras-base incorporadas
- RPG exclusivamente textual, sem reintroduzir a experiência 3D.
- Atributos devem ser considerados em toda cena.
- Prazo de 24 horas para cenas, conforme regra informada.
- HP não aumenta automaticamente.
- Limite de bônus +80%, exceto HP.
- Bônus por rank: E +20%, D +30%, C +40%, B +50%, A +60%, S/SS +70%, U +80%.
- ON: narrar tentativa de esquiva sem determinar resultado alheio.
- OFF: sem custo de Ki.
- Não controlar ações, falas ou pensamentos de NPCs e outros jogadores.
- Habilidades raciais, personalizadas e títulos permanecem separados.
- Não revelar o Domínio dos Conceitos.

Confira `DEPLOY.md` para publicar a interface e ativar o backend.

## Estado honesto da entrega
A interface e o armazenamento local estão implementados no repositório. A sincronização Firebase depende de inserir a configuração Web e autenticar. A IA real depende de configurar a chave Gemini como segredo e publicar a Cloud Function. Nenhuma chave privada foi colocada no código.


## AI Headquarters
A especificação técnica e o roadmap da nova central de IA estão em [docs/AI_HEADQUARTERS_ARCHITECTURE.md](docs/AI_HEADQUARTERS_ARCHITECTURE.md), [docs/IMPLEMENTATION_ROADMAP.md](docs/IMPLEMENTATION_ROADMAP.md) e [docs/FIRESTORE_DATA_MODEL.md](docs/FIRESTORE_DATA_MODEL.md), além do [guia de configuração individual](docs/AGENT_CONFIGURATION.md). A branch de fundação adiciona um registry server-side para dez agentes com provider/modelo configuráveis individualmente, um Diretor Supremo independente, perfis vocais únicos e adaptadores de modelo Gemini, OpenAI e Anthropic. O painel já permite consultar perfis autenticados, conversar individualmente com um agente e sincronizar propostas com decisões persistidas no Firestore. A ativação de provedores exige configurar as credenciais no Secret Manager e os modelos por variável de ambiente; perfis de voz estão identificados, mas o pipeline de áudio/STT/TTS/WebRTC ainda não foi conectado. Consulte o roadmap para o estado e os critérios de conclusão de cada fase.
