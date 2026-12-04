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

## Formatos: nem toda peça é uma imagem (pedido de Sidarta, 2026-12-04)

A prévia recebe uma lista de mídias, cada uma com o tipo (imagem ou vídeo), e não uma imagem única. Formatos a cobrir:

- Instagram: post de imagem, carrossel, vídeo/Reels e Story (9:16, em sequência, com a barra de progresso);
- LinkedIn: texto, texto com imagem, carrossel de documento e vídeo;
- WhatsApp: texto, imagem com legenda e vídeo com legenda;
- Discord: mensagem em markdown, com anexo de imagem ou vídeo.

A peça em vídeo tem cartaz (poster) para a captura estática e toca na story.

## Bibliotecas que já existem (levantamento de 2026-12-04, npm)

| Pacote | O que cobre | Licença | Situação | Serve? |
| --- | --- | --- | --- | --- |
| `@automattic/social-previews` 3.4.5 | LinkedIn, Instagram (post), Facebook, X, Threads, Bluesky, Mastodon, Tumblr, Nextdoor, Google; mídia com tipo (vídeo incluso) | GPL-2.0-or-later | ativo (11/2026) | Só como referência visual: é React e é GPL, e o Storytype é MIT |
| `@skyra/discord-components-core` 4.0.2 | mensagem do Discord (embeds, anexos, reações) | MIT | 06/2025 | Sim: são Web Components e funcionam no Vue sem adaptador |
| `vue-insta-stories` 0.9.8 | tocador de Stories em Vue | MIT | parado desde 09/2023, pede `@vue/composition-api` | Não: é um tocador, não uma prévia; só referência |
| `vue-discord-message` / `@discord-message-components/vue` | Discord | MIT | parados desde 2022 | Não |

Não existe biblioteca Vue que cubra LinkedIn, Instagram (com Stories) e WhatsApp.

Sugestão do agente, a confirmar por Sidarta: componentes próprios em Vue para LinkedIn, Instagram e WhatsApp, usando a Automattic só como referência de medidas e hierarquia, sem copiar código. Para o Discord, usar os Web Components da Skyra, embrulhados num componente nosso, para que a entrada seja a mesma das outras prévias.
