# Task 028 — Prévias de publicação por meio de divulgação: LinkedIn, WhatsApp, Instagram e Discord

Status: pending
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-04). Peças de comunicação (o anúncio de uma funcionalidade) precisam ser vistas antes de aprovadas e publicadas, do jeito que vão aparecer em cada meio de divulgação. Já existe, num projeto privado de Sidarta, uma página fiel de publicação no LinkedIn (autor, texto, reações por tipo, comentários com respostas e avatares, e uma faixa que avisa que é simulação), presa à plataforma de lá. A regra dele: o que é reaproveitado entre projetos vem para o Storytype; marca e o que é da plataforma ficam no projeto. Escopo: (1) extrair a prévia do LinkedIn como peça pura (a publicação entra, o HTML ou o componente sai), sem a plataforma de origem e com a faixa de simulação recebendo a marca de fora; (2) fazer na mesma família as prévias do grupo de WhatsApp (balão, texto puro), do Instagram (imagem quadrada e legenda) e das notas de versão no Discord (markdown); (3) stories de cada uma, com o link direto da story. Tipos de entrada genéricos (autor, texto, imagem, quando, repercussão opcional), sem depender de um padrão de divulgação específico. Primeiro consumidor previsto: o exemplo de referência de um padrão de engenharia público, que hoje usa maquetes improvisadas.

## Tasks

- [ ] Task 1
- [ ] Task 2
- [ ] Task 3

## Notes

Add any relevant notes or links here.

## Desenho (sugestão do agente, aceita por Sidarta em 2026-12-04)

- `utils/` (TS puro): uma função por meio, que recebe a publicação e devolve o HTML. Serve para quem gera página estática ou captura com Playwright.
- `composables/` e componentes Vue: as mesmas prévias para quem usa Vue.
- A faixa de simulação recebe o texto, a cor e o símbolo do projeto. Nenhuma marca fica no Storytype.
- Os tipos ficam em `.types.ts`, e cada prévia tem testes e story.
