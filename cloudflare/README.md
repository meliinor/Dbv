# DBV Cloudflare Worker

Backend alternativo para substituir Firebase Cloud Functions. Mantém Firebase Authentication e Firestore, usando Firestore REST com o ID token do próprio usuário e as regras de segurança do Firestore.

## Estado

Código integrado à branch `main`. O build de produção do Worker `dbv` foi concluído com sucesso em 29/12/2026. Para habilitar as rotas de IA, ainda é necessário configurar os secrets e o binding KV no painel Cloudflare.

## Configuração no painel Cloudflare
1. Abra [o Worker dbv no Cloudflare](https://dash.cloudflare.com/976a8f46a6566212db89c8cb74424f38/workers/services/view/dbv/production). O deploy pelo GitHub já está conectado.
2. Crie um namespace em Workers & Pages → KV, por exemplo `DBV_LIMITS`, e adicione o binding com o nome exato `DBV_LIMITS` nas configurações do Worker. Sem esse binding, as rotas de IA ficam bloqueadas por segurança.
3. Defina os secrets `GEMINI_API_KEY` e `OPENAI_API_KEY` (adicione apenas os provedores que pretende usar).
4. Confirme a variável `FIREBASE_PROJECT_ID=dbv-c85a4`.
5. Em Settings → Domains & Routes, copie a URL `https://dbv.<sua-conta>.workers.dev` (o subdomínio é específico da conta).
6. No DBV, em Configurações, cole essa URL no campo Backend e teste `/health`.

## Firestore

Antes de usar a memória e as propostas, publique as regras do arquivo `firestore.rules` no Firebase Console: Firestore Database → Rules → colar o conteúdo do arquivo → Publish. Elas restringem cada usuário aos próprios documentos em `users/{uid}`. O Worker usa o token Firebase do usuário; não usa uma chave administrativa.

## Segurança e limites
- Não coloque chaves de IA no frontend nem no GitHub.
- O Worker valida os Firebase ID tokens com as chaves públicas do Firebase Auth.
- O Firestore REST aplica as regras do projeto ao token do usuário. A regra atual permite acesso somente ao próprio `users/{uid}`.
- A aprovação de proposta apenas registra a decisão; não executa deploy nem altera código automaticamente.
- O Worker limita a 12 chamadas por usuário por hora usando KV (limite aproximado sob concorrência).
- A execução paralela de dez agentes pode consumir cotas de IA. Configure limites e alertas nos painéis dos provedores antes de habilitar o endpoint para uso público.
- Perfis de voz são identificadores preparados; geração de voz, STT e WebRTC ainda precisam de integração.
- Este backend não cria contas, não altera faturamento e não publica Worker na conta Cloudflare do usuário.
