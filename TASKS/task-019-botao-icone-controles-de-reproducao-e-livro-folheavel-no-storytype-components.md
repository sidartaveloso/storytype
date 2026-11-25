# Task 019 — botão, ícone, controles de reprodução e livro folheável no @storytype/components

Status: in-progress
Type: feat
Assignee: sidartaveloso

## Description

Quatro peças genéricas de interface, que qualquer player, apresentação ou
leitor de páginas usa, entram no `@storytype/components`: um botão, um
componente de ícone, os controles de reprodução e um livro em que a folha vira.
O pacote ainda não tem nenhuma delas: os componentes de hoje usam o `q-btn` e o
`q-icon` do Quasar por dentro, sem um botão ou um ícone próprio.

Como os componentes da task-018, eles não dependem de design system de fora:
todo texto visível vem de props, com padrão em inglês, e as medidas e as cores
ficam em custom properties `--storytype-<componente>-…`, lidas com padrão
(`var(--…, padrão)`), para valerem de qualquer ancestral ou do próprio
elemento.

## Design

No padrão do pacote (pasta kebab-case, arquivos PascalCase,
`.vue/.types/.mock/.spec/.stories/index`), API e stories em inglês:

- `atoms/icon` — `Icon`: desenha o componente de ícone que recebe (`icon`),
  com `size` (18) e `strokeWidth` (1.75). Serve para os ícones do
  `@lucide/vue` e para qualquer componente que aceite `size` e
  `stroke-width`. Sem `ariaLabel`, é decorativo (`aria-hidden`); com ele,
  `role="img"`.
- `atoms/button` — `Button`: `variant` (`outline`, `primary`, `ghost`), `size`
  (`md` 40px, `sm` 32px), `icon` à esquerda (desenhado pelo `Icon`), `pressed`
  (a escolha atual de um grupo, `aria-pressed`) e `disabled`. Sem texto no
  slot, vira botão só de ícone, e o nome acessível vem de `ariaLabel`.
- `molecules/playback-controls` — `PlaybackControls`: anterior, o botão
  principal (iniciar, pausar, retomar ou repetir, conforme o `state`), próximo
  e a posição (`3 of 10`). Não deixa passar das pontas; com `state: 'closed'`,
  nenhum controle funciona. Emite `command`. Os rótulos vêm de `labels` e a
  posição de `formatPosition`, com padrões em inglês.
- `molecules/flip-book` — `FlipBook`: um livro aberto em uma página ou em duas
  sobre a lombada, em que a folha vira em 3D, curvando em faixas com luz e
  sombra. As páginas são URLs de imagem; a página aberta é controlada por
  quem usa (`page`); arrastar ou deslizar vira a folha e emite `flip`. Indo
  pela prop a uma página distante, as folhas passam uma a uma até ela, dentro
  de `maxPassageMs`. Com `openPages: 'auto'`, abre em duas a partir de
  `twoPageMinWidth`.

O que não é componente vai para `src/utils`: `utils/page-flip`, a geometria da
virada e as páginas visíveis juntas, funções puras testáveis sem navegador.

Os ícones dos controles de reprodução são os do `@lucide/vue`, que entra como
dependência par (como o `vue`): o ícone desenhado é o da versão de quem usa, e
o pnpm e o npm o instalam sozinhos para quem ainda não tem. Opcional, ele
quebraria quem importa da raiz do pacote sem tê-lo, porque a raiz exporta o
`PlaybackControls`.

O `FlipBook` é adaptado do flipbook-vue (MIT, © 2019-2023 Takeshi Sone); a
licença vai ao lado do componente e o cabeçalho dos arquivos adaptados diz de
onde vêm, como a licença pede.

## Tasks

- [x] `Icon` e `Button`
- [x] `PlaybackControls`, com `@lucide/vue` como dependência par e externo no
      build
- [x] `utils/page-flip` e `FlipBook`, com a licença
- [x] Exportar no `src/index.ts`; changeset `minor` do `@storytype/components`
- [x] Gates: biome, typecheck, specs, stories (navegador, com a11y), build e
      `storytype analyze`

## Critérios de Aceitação

- [x] Os quatro componentes e o `utils/page-flip` no `@storytype/components`,
      com API em inglês e textos visíveis por props
- [x] As cores e medidas de `Button` e `PlaybackControls` mudam por custom
      properties `--storytype-…`, de um ancestral ou do próprio elemento (uma
      story confere)
- [x] Nenhum nome de empresa, produto ou projeto de origem em código, mocks,
      stories, docs ou commits; os exemplos usam termos genéricos
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` (specs e stories) e
      `pnpm build` limpos em `packages/components`
- [x] `storytype analyze` sem cair da nota de hoje

## Notes

- Fora de escopo: publicar no npm (a pedido de Sidarta Veloso).
- `Button`: `pressed` ausente não põe `aria-pressed`; `pressed: false` põe
  `aria-pressed="false"`, para o leitor de tela anunciar os botões de um grupo
  de escolha como alternáveis, mesmo os que não estão marcados.
- As fontes têm padrão `system-ui, -apple-system, 'Segoe UI', sans-serif`, e não
  `inherit`: o `font` abreviado da posição dos controles não aceita `inherit`
  dentro do `var()`.
- `PlaybackControls` usa `role="group"` num `<div>`. O Biome sugere `<fieldset>`
  (`a11y/useSemanticElements`), que é para agrupar campos de formulário e traz
  borda, espaçamento e `min-inline-size` próprios; a regra fica desligada só
  para esse arquivo, no `biome.json` (um comentário de supressão na raiz do
  template viraria um nó a mais na raiz em modo de desenvolvimento).
- Com `prefers-reduced-motion: reduce`, o `Button` zera a duração da
  transição.
- `FlipBook`: os specs rodam no jsdom (os de origem rodavam no happy-dom). O
  `trigger` do vue-test-utils não consegue preencher `button` e `clientX` num
  `PointerEvent` do jsdom, então o spec cria o evento; e o jsdom não carrega
  imagens, então o spec dá `complete` às imagens. O componente é o mesmo.
- Gates de 2026-11-24: `pnpm lint` (só o aviso antigo do `CardAction`),
  `pnpm typecheck`, `pnpm test` (217 specs e 131 stories no Chromium, com
  a11y), `pnpm build` e `storytype analyze` em 96%, como antes, com 18 de 18
  componentes em 100%. O `normalize` não tem nada a mudar.
