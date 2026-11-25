# Task 020 — FlipBook com a lombada em cima: a folha vira para cima

Status: in-progress
Type: feat
Assignee: sidartaveloso

## Description

O `FlipBook` (task-019) é um livro com a lombada na vertical: a folha vira da
direita para a esquerda. Pedido de Sidarta Veloso (2026-11-24): o mesmo
componente também como um livro preso em cima, como um bloco ou um calendário
de parede, em que a folha vira para cima em torno de uma lombada horizontal.

É outra geometria da virada, e não outro componente: a página aberta, o
`flip`, a capa, a passagem das folhas até uma página distante e o movimento
reduzido valem do mesmo jeito. Quem usa o `FlipBook` hoje não vê mudança
nenhuma.

## Design

- Prop `binding`: `'side'` (padrão, o livro de hoje) ou `'top'` (a lombada
  em cima).
- A lombada em cima é a lombada lateral vista pela diagonal: o componente
  desenha a virada como hoje, num "espaço da virada" com x e y trocados, e uma
  reflexão 2D na diagonal (`TRANSPOSE`, `matrix(0, 1, 1, 0, 0, 0)`) põe o
  palco de pé. As imagens das páginas e das faixas recebem a mesma reflexão de
  novo, que as desvira. A geometria da virada não muda: o ponto de fuga do
  original já fica no meio da página (as faixas giram com
  `transform-origin: center left`), então a folha sai simétrica também com a
  lombada em cima.
- Uma página aberta: a folha sobe e o verso passa por cima da lombada, como
  num bloco. Duas abertas (`openPages: 2`): as páginas ficam uma sobre a
  outra, como um calendário de parede aberto; a capa abre sozinha embaixo.
  Com `openPages: 'auto'`, a lombada em cima abre uma página: a altura do
  livro sai da largura, e não há altura disponível para medir uma segunda.
- Arrastar ou deslizar na vertical vira a folha (para cima, a próxima); a
  rolagem horizontal fica com o navegador (`touch-action: pan-x`).
- Em `utils/page-flip`, funções puras: `sizeInFlipSpace`, `dragInFlipSpace`,
  `transposedPosition` e a constante `TRANSPOSE`.

## Tasks

- [x] A troca de eixos em `utils/page-flip` (a geometria da virada fica
      como está), com specs
- [x] `binding: 'top'` no `FlipBook`: uma e duas páginas, capa, arraste
      vertical e passagem das folhas
- [x] Stories `Spine at the top` e `Spine at the top, two pages, with cover`,
      com a11y
- [x] Changeset `minor` do `@storytype/components`
- [x] Gates: biome, typecheck, specs, stories, build e `storytype analyze`

## Critérios de Aceitação

- [x] Com `binding: 'top'`, a folha vira para cima em torno da lombada
      horizontal, em uma página e em duas, com e sem capa
- [x] Arrastar ou deslizar na vertical vira a folha e emite `flip`; a
      rolagem horizontal da página não é capturada
- [x] A prop `page`, a passagem das folhas (`maxPassageMs`) e
      `durationMs: 0` valem como no livro de lombada lateral
- [x] Sem `binding`, nada muda: os specs e as stories do livro de hoje passam
      sem alteração
- [x] Nenhum nome de empresa, produto ou projeto de origem em código, mocks,
      stories, docs ou commits
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` (specs e stories) e
      `pnpm build` limpos em `packages/components`; `storytype analyze` sem
      cair

## Dependencies

- task-019: o `FlipBook` nasce nela. Esta começa da branch dela, ou depois
  que ela entrar na `develop`.

## Notes

- Fora de escopo, a pedido: virar a página com a roda do mouse ou com o
  arraste vertical no livro de lombada lateral.
- Conferido no Chromium (2026-11-25), segurando a folha no meio do arraste:
  com a lombada em cima, a folha passa das bordas esquerda e direita na mesma
  medida (10, 17, 17 e 9 px nos quatro pontos), em uma página e em duas.
