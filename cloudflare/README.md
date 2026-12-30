# DBV Cloudflare Worker

Backend do Dragon Ball Versus. Usa Firebase Authentication e Firestore REST com o token do próprio usuário.

## Configuração

1. Worker de produção: https://dash.cloudflare.com/976a8f46a6566212db89c8cb74424f38/workers/services/view/dbv/production
2. Secret no Cloudflare: `GEMINI_API_KEY` (obrigatório). O runtime usa Gemini Flash automaticamente.
3. Variável: `FIREBASE_PROJECT_ID=dbv-c85a4`.
4. No DBV, em Configurações, mantenha a URL do Worker e teste a conexão.

## KV e limite de uso

O binding KV `DBV_LIMITS` é opcional. Se estiver configurado, aplica o limite aproximado de 12 chamadas por usuário por hora. Se não estiver configurado, o backend continua funcionando e não bloqueia a IA por falta de KV. Não é necessário criar KV para ativar os agentes.

## Agentes

Os dez especialistas e o Diretor Supremo possuem identidade fixa definida no servidor: nome, função, especialidade, personalidade, história e perfil vocal individual. A configuração do provedor/modelo é automática (Gemini Flash por padrão); o formulário manual foi removido. Perfis vocais estão preparados para uma futura integração de áudio, mas ainda não geram voz.

## Firestore e segurança

- Publique as regras de `firestore.rules` no Firebase Console.
- Não coloque chaves de IA no frontend nem no GitHub.
- O Worker valida Firebase ID tokens e acessa os dados do usuário autenticado.
- A aprovação de proposta registra a decisão; não executa alterações automaticamente.
- As dez análises são paralelas e podem consumir cotas de IA.
