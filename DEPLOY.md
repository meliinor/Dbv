# Publicação e conexão do Gemini

## 1. Publicar a interface (GitHub Pages)

1. Abra **Settings → Pages** no repositório `meliinor/Dbv`.
2. Em **Build and deployment → Source**, escolha **GitHub Actions**.
3. Abra **Actions** e permita a execução do workflow, se o GitHub solicitar.
4. O workflow `.github/workflows/pages.yml` publica automaticamente cada atualização da branch `main`.
5. O endereço esperado é https://meliinor.github.io/Dbv/ .

## 2. Configurar Firebase

O projeto foi preparado para Firebase Authentication, Firestore e Cloud Functions.

1. Abra https://console.firebase.google.com/ e selecione o projeto `rpg-dragon-ball`.
2. Em Authentication → Sign-in method, habilite **Google**.\n3. Em Firestore Database, crie o banco de dados (modo de produção) na região `southamerica-east1`.\n4. Em Authentication → Settings → Authorized domains, adicione `meliinor.github.io`.\n5. Em Project settings → General → Your apps, registre ou selecione um app Web e copie o objeto de configuração.\n6. No app publicado, abra Configurações, cole a configuração Web e clique **Conectar Firebase**.\n7. Clique **Entrar com Google**.\n8. O Firestore guarda os dados do usuário em `users/{uid}/app/state`; as regras impedem que um usuário leia os dados de outro.\n\n
3. Em Authentication → Settings → Authorized domains, adicione `meliinor.github.io`.
4. Em Project settings → General → Your apps, registre ou selecione um app Web e copie o objeto de configuração.
5. No app publicado, abra Configurações, cole a configuração Web e clique **Conectar Firebase**.
6. Clique **Entrar com Google**.
7. O Firestore guarda os dados do usuário em `users/{uid}/app/state`; as regras impedem que um usuário leia os dados de outro.

## 3. Habilitar Gemini com chave protegida

A chave da API deve ficar no Secret Manager, nunca no navegador, GitHub Pages ou neste repositório.

1. Crie uma chave no Google AI Studio: https://aistudio.google.com/app/apikey
2. No terminal, instale Firebase CLI e autentique:
   `npm install -g firebase-tools`
   `firebase login`
3. Na pasta do projeto, selecione o projeto:
   `firebase use rpg-dragon-ball`
4. Defina o segredo:
   `firebase functions:secrets:set GEMINI_API_KEY`
   Cole a chave quando o terminal pedir.
5. Instale as dependências e publique:
   `cd functions && npm install && cd ..`
   `firebase deploy --only functions,firestore:rules`
6. Copie a URL HTTPS base da função `api` mostrada pelo Firebase (normalmente termina em `/api`). Cole essa URL base no campo Backend Gemini; o aplicativo acrescenta automaticamente `/api/agent-work` nas análises e `/health` no teste.
7. No aplicativo → Configurações → Backend Gemini, cole a URL completa do endpoint e salve.
8. Teste a conexão. Depois, faça login Google e envie uma análise.

**Atenção a cobrança:** publicar Cloud Functions exige que o projeto Firebase esteja no plano Blaze com faturamento habilitado, mesmo que o uso fique dentro de cotas gratuitas. A API Gemini também pode ter limites e preços próprios. Confira os valores e limites antes de ativar. O app não ativa cobrança por você.

## 4. Como funciona a equipe

- Cada uma das dez especialidades recebe a mesma solicitação, ficha e regras.
- As dez análises são executadas em paralelo no backend.
- O Chefe de Orquestra recebe os relatórios e produz uma proposta consolidada.
- A proposta é salva no Firestore e devolvida como **pendente de aprovação**.
- O usuário decide se aprova, rejeita ou solicita revisão.
- A função limita o uso a 12 análises por usuário por hora.

## 5. Limitações desta entrega

- A interface e os módulos de ficha, cenas, habilidades, transformações, missões, regras, propostas e backup funcionam no navegador.
- Sem login Firebase, os dados permanecem apenas no armazenamento local do dispositivo.
- Com login Firebase, o estado principal sincroniza na nuvem por usuário.
- A análise real com Gemini só funciona depois da publicação da Cloud Function e da configuração do segredo.
- Aprovar uma proposta registra a decisão no aplicativo; não altera automaticamente código ou regras do jogo.
- A aplicação não é 3D. O foco é RPG textual.

## 6. Modelo Gemini

O backend está configurado com `gemini-3.8-flash`. Consulte a documentação oficial para verificar disponibilidade, cotas e preços atuais antes da publicação:
https://firebase.google.com/docs/ai-logic/models
