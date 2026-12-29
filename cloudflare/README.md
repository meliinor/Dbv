# DBV Cloudflare Worker

Backend alternativo para substituir Firebase Cloud Functions. Mantém Firebase Authentication e Firestore, usando Firestore REST com o ID token do próprio usuário e as regras de segurança do Firestore.

## Configuração no painel Cloudflare
1. Crie um Worker chamado `dragon-ball-versus-api` e conecte este repositório/branch, ou publique com Wrangler.
2. Defina os secrets `GEMINI_API_KEY` e `OPENAI_API_KEY` (adicione apenas os provedores que pretende usar).
3. Confirme a variável `FIREBASE_PROJECT_ID=dbv-c85a4`.
4. Publique e copie a URL `https://dragon-ball-versus-api.<sua-conta>.workers.dev`.
5. No DBV, em Configurações, cole essa URL no campo Backend e teste `/health`.

## Segurança e limites
- Não coloque chaves de IA no frontend nem no GitHub.
- O Worker valida os Firebase ID tokens com as chaves públicas do Firebase Auth.
- O Firestore REST aplica as regras do projeto ao token do usuário. A regra atual permite acesso somente ao próprio `users/{uid}`.
- A aprovação de proposta apenas registra a decisão; não executa deploy nem altera código automaticamente.
- A execução paralela de dez agentes pode consumir cotas de IA. Configure limites e alertas nos painéis dos provedores antes de habilitar o endpoint para uso público.
- Perfis de voz são identificadores preparados; geração de voz, STT e WebRTC ainda precisam de integração.
- Este backend não cria contas, não altera faturamento e não publica Worker na conta Cloudflare do usuário.
