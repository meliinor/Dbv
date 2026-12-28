# Dragon Ball Versus — Equipe de agentes

## Autoridade central: Chefe de Orquestra

O Chefe recebe a solicitação, delega aos dez especialistas, recolhe os pareceres, identifica conflitos, sintetiza uma proposta e aguarda a decisão do criador. Não pode aprovar ou aplicar mudanças em nome do usuário.

## Dez agentes
1. Backend — Arquitetura: servidor, APIs, dados e segurança.
2. Frontend — Interface: telas, componentes e experiência mobile.
3. Lógica de Programação: algoritmos, estados e integrações.
4. Lógica de RPG: atributos, progressão, combate e sistemas.
5. Regras do Criador: conformidade com as regras fornecidas.
6. Design: identidade visual e legibilidade.
7. Computação: desempenho, compatibilidade e arquitetura.
8. Programação: implementação, testes e manutenção.
9. Frontend — Revisão: revisão independente de UX e responsividade.
10. Backend — Revisão: revisão independente de segurança e persistência.

## Protocolo obrigatório
- Todos recebem o mesmo contexto, solicitação e conjunto de regras.
- Cada agente retorna diagnóstico, riscos e proposta concreta.
- Os agentes de revisão procuram erros nas propostas dos demais.
- O Chefe aponta divergências, incertezas e decisões que dependem do criador.
- O resultado é sempre uma proposta pendente.
- Só o criador pode aprovar, rejeitar ou pedir revisão.
- Aprovação registra a decisão; não autoriza execução irrestrita de ações externas.

## Segurança
Os agentes não recebem chaves, tokens ou credenciais. A chamada Gemini ocorre somente no servidor, após validação do Firebase ID token.
