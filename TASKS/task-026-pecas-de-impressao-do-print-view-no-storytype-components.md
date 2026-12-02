# Task 026 — Peças de impressão do print-view no @storytype/components

Status: in-progress
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-01): a extensão de impressão do Directus saiu
para um monorepo próprio, `devix/print-view`, que já usa
`@storytype/components/utils/print-geometry`. Parte do que ela tem não sabe
nada de Directus e serve a qualquer projeto que imprime: o modo colorido / preto
e branco, o CSS dos fragmentos imprimíveis, a escala da arte para caber num
cartão e a montagem da folha (páginas, grade, células com marcas de corte). A
regra dele: o que é reaproveitado entre projetos vem para o Storytype; marca e
o que é da plataforma ficam no projeto.

Origem, em `devix/print-view/packages/directus-extension/src/`:
`shared/print-mode/`, `layout/fragment-css.ts`, `layout/art-scale.ts`,
`module/sheet-css.ts` e `shared/sheet-cell.ts`. Fica lá tudo o que usa
`@directus/extensions-sdk`, `useApi`, `useStores`, os componentes `v-*` e o
contrato `print_settings` (`cellSource`, que resolve a URL a partir dele).

## Design

- `composables/use-print-mode/` — `usePrintMode`: colorido ou preto e branco,
  a preferência em `localStorage` (que pode falhar sem quebrar), e `print()`.
  Composable usa Vue, então não vai em `utils/` (que é TypeScript puro): ganha
  a pasta `composables/` da especificação e a saída `./composables/*`.
  Nomes do Storytype: chave `storytype-print-mode`, classe `storytype-print-bw`,
  variáveis `--storytype-print-ink`, `--storytype-print-ink-2` e
  `--storytype-print-muted`, com padrão neutro (a cor da marca fica no projeto).
- `utils/print-geometry/` ganha o que é geometria: `PX_PER_MM`, `mmToPx`,
  `artScale` (a arte em mm numa caixa em px, nunca acima de 1),
  `sheetCellContentCss` (como o conteúdo preenche a célula: fragmento, iframe,
  vazio) e `sheetCss` (a folha inteira: `@page`, página, grade, marcas e
  conteúdo).
- `utils/print-fragment/` — `splitFragment` separa o `<style>` do fragmento;
  `adoptFragmentCss` põe uma cópia por folha de estilo no documento, com
  contagem de referências.
- `PrintSheet` não ganha variante: ele é uma folha de um item só, com sangria e
  marcas em volta do slot. A folha montada é outra coisa — papel com N itens em
  páginas — e vira o template `PrintSheetGrid`, que usa a mesma geometria. Cada
  célula é um `PrintCellSource` (`fragment` com o HTML, `frame` com a URL, ou
  `none`), ou o slot `cell` para quem quiser desenhar a célula. O CSS dos
  fragmentos é adotado e liberado pelo próprio componente. `printMode` aplica a
  classe do preto e branco.

## Tasks

- [ ] `utils/print-geometry`: escala da arte e CSS da folha, com specs primeiro
- [ ] `utils/print-fragment`, com specs
- [ ] `composables/use-print-mode` e os tokens CSS, com specs; saída `./composables/*`
- [ ] `templates/print-sheet-grid` (`.vue/.types/.mock/.spec/.stories/index`)
- [ ] `storytype analyze` / `normalize` no pacote
- [ ] README (en, pt-BR)
- [ ] Gates: biome, typecheck, specs, stories (navegador), build
- [ ] Lista do que o print-view troca para importar daqui

## Critérios de Aceitação

- [ ] Um projeto sem Directus monta uma folha com fragmentos ou iframes,
      com marcas de corte, em colorido ou preto e branco, só com
      `@storytype/components`
- [ ] Nenhum nome `print-view` no Storytype

## Notes

- Publicar no npm e dar push é decisão de Sidarta Veloso.
- O print-view não muda nesta task; a lista do que ele troca fica nas notas.
