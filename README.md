# Dragon Ball Versus — Studio 2.0

Nova base do RPG textual Dragon Ball Versus, separada do aplicativo anterior.

## Visão atual

- Painel responsivo em português.
- Dez agentes especializados, organizados sob o Chefe de Orquestra.
- Fluxo inicial de registro de solicitações.
- Histórico local de solicitações.
- Área de propostas e revisão.
- Nenhuma experiência 3D: o foco é o RPG textual.

## Estado técnico

Esta primeira entrega é uma interface funcional de organização local. Ela **não** simula agentes reais e ainda não chama o Gemini.

### Próximas etapas

1. Definir e implementar o backend seguro.
2. Conectar Gemini pelo servidor, sem expor a chave no navegador.
3. Implementar o Chefe de Orquestra e a colaboração real entre os dez agentes.
4. Criar propostas, revisões, aprovações e trilha de auditoria persistente.
5. Implementar regras do RPG com base nas regras fornecidas pelo criador.
6. Testar os fluxos antes de publicar.

## Executar

Abra `index.html` no navegador ou publique a raiz deste repositório com GitHub Pages.

Os dados desta versão inicial ficam no armazenamento local do navegador e não sincronizam entre dispositivos.

## Segurança

Não coloque chaves de API no frontend. A integração Gemini deve ocorrer exclusivamente em ambiente de servidor.
