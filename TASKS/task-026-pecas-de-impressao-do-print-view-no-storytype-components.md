# Task 026 — Peças de impressão do print-view no @storytype/components

Status: done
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
  `none`), ou o slot `content` para quem quiser desenhar a célula. O CSS dos
  fragmentos é adotado e liberado pelo próprio componente. `printMode` aplica a
  classe do preto e branco. O slot chama `content`, não `cell`: no Storybook as
  props e os slots dividem os `args`, e `cell` já é a geometria.

## Tasks

- [x] `utils/print-geometry`: escala da arte e CSS da folha, com specs primeiro
- [x] `utils/print-fragment`, com specs
- [x] `composables/use-print-mode` e os tokens CSS, com specs; saída `./composables/*`
- [x] `templates/print-sheet-grid` (`.vue/.types/.mock/.spec/.stories/index`)
- [x] `storytype analyze` / `normalize` no pacote
- [x] README (en, pt-BR)
- [x] Gates: biome, typecheck, specs, stories (navegador), build
- [x] Lista do que o print-view troca para importar daqui
- [x] Publicar a 0.7.0 (Sidarta) e trocar no print-view (task-002 de lá, commit 47dce36)

## Critérios de Aceitação

- [x] Um projeto sem Directus monta uma folha com fragmentos ou iframes,
      com marcas de corte, em colorido ou preto e branco, só com
      `@storytype/components`
- [x] Nenhum nome `print-view` no Storytype

## Notes

- Publicar no npm e dar push é decisão de Sidarta Veloso.
- O print-view não muda nesta task; a lista do que ele troca está abaixo.
- `storytype normalize --dry-run`: nada a mudar. `storytype analyze`: 21
  componentes, 130/135. Os 5 pontos que faltam já faltavam antes: o pacote não
  tem pasta `docs/`.
- Conferido no Storybook: o fragmento preenche a célula (arte + sangria), o
  iframe e a célula vazia ocupam o lugar delas, as marcas de corte ficam na
  moldura e o preto e branco chega ao fragmento.
- Achado no caminho: numa worktree nova, `pnpm typecheck` do components falha
  em `SoundMap.stories.ts` até `@storytype/sounds` e `sounds-earshot` serem
  construídos, porque o `typecheck` do turbo não depende de `^build`. Isso já
  acontecia antes desta task.
- Revisão independente (padrões e spec), em 2026-12-01. O que foi corrigido:
  - `-ink-2` ignorava a marca posta num ancestral, porque era calculado no
    `:root` e herdado pronto. Agora é derivado de novo em todo elemento
    `storytype-print-scope`, e o `PrintSheetGrid` é um deles. A story
    `Brand colours` prova: ela falha sem o escopo.
  - As cores fixas do aviso, da sombra e da célula vazia viraram variáveis CSS
    com padrão.
  - A lógica dos estilos de fragmento saiu do `PrintSheetGrid` para
    `utils/print-fragment`, a pedido de Sidarta: `planFragmentCssSync`, pura e
    com teste, e `createFragmentCssSet`, que o componente chama.
  - `printModeClass` ganhou um tipo próprio.
  - O README diz que os tokens vêm de `./styles`.
  - A lista do print-view foi completada: o seed, o README da raiz, a mensagem de
    "não cabe" e as linhas do `PrintCard` e dos testes.
- O que ficou de fora de propósito:
  - `usePrintMode` segue com getters, como na origem, e não com refs.
  - `artScale` segue em `print-geometry`, porque converte mm em px.
  - `.spec.ts` e CSS sem SCSS seguem os vizinhos (`print-geometry`, `PrintSheet`).
  - No SSR, os fragmentos ficam sem estilo até a hidratação; isso está comentado
    no componente.
- Gates de 2026-12-01, sem cache (`pnpm check` e `turbo run lint typecheck
  build test --force`): 21 de 21. No components, 328 specs e 183 stories no
  Chromium, com o portão de acessibilidade.

## O que o print-view troca

Storytype: branch `feat/task-026` (worktree `great-chatelet-01f4c1`), sem push e
sem publicação. O print-view não foi alterado.

### Versão mínima

- `packages/directus-extension/package.json`: `@storytype/components` de `^0.4.0`
  para **`^0.7.0`**. É a próxima minor depois da 0.6.1: o semantic-release lança
  uma minor por causa do `feat`. Enquanto ela não estiver no npm, dá para testar
  com `link:` para `storytype/packages/components`, mas sem commitar.

### Modo de impressão (`shared/print-mode/`): apagar a pasta

- `import { usePrintMode } from '@storytype/components/composables/use-print-mode'`
  - Os tipos mudam de nome: `IUsePrintMode` vira `UsePrintMode`, e
    `IUsePrintModeOptions` vira `UsePrintModeOptions`. `PrintMode` continua.
  - A chave muda de `print-view-print-mode` para `storytype-print-mode`, e a
    preferência salva se perde. Para manter a chave antiga, use
    `usePrintMode({ storageKey: 'print-view-print-mode' })`.
  - A classe muda de `print-view-bw` para `storytype-print-bw`.
- `import '../../../shared/print-mode/print-tokens.css'` sai. Entra
  `import '@storytype/components/styles'`, que já traz os tokens. É obrigatório:
  importar só o composable não traz as variáveis nem a classe.
- `printModeClass` agora tem o tipo `PrintModeClass`
  (`'storytype-print-bw' | ''`), não `string`.
- Os mocks de `'../../../shared/print-mode/index.js'` em `SheetPage.test.ts` e
  `module/index.test.ts` passam a mockar o módulo do Storytype. Em
  `SheetPage.test.ts`, as linhas 210 (`printModeClass = 'print-view-bw'`) e 216
  passam a usar `storytype-print-bw`.

### Variáveis CSS

| print-view | Storytype |
|---|---|
| `--print-view-ink` | `--storytype-print-ink` |
| `--print-view-ink-2` | `--storytype-print-ink-2` |
| `--print-view-muted` | `--storytype-print-muted` |
| classe `print-view-bw` | classe `storytype-print-bw` |

- Os lugares são:
  - `SheetPage.vue`, linhas 398, 418, 453, 458 e 459;
  - o comentário de `mocks/directus-mocks.ts:119`;
  - a tabela do `packages/directus-extension/README.md`, por volta da linha 297;
  - o `README.md` da raiz do monorepo, linhas 58–60;
  - o fragmento de exemplo do seed, `packages/directus-extension/scripts/seed.ts:48`
    (`var(--print-view-ink,#071d35)`).
- **A cor da marca fica no print-view.** O padrão do Storytype é neutro
  (`#1d2733`, `#5b6673`, em `:where(:root)`, sem peso). Para manter `#071d35` e
  `#4a5c70`, ponha em `.print-sheet-page`:
  `--storytype-print-ink:#071d35;--storytype-print-muted:#4a5c70` e a classe
  `storytype-print-scope`.
  - O `-ink-2` (um tom de `-ink`) é derivado de novo em todo elemento com
    `storytype-print-scope`. Na `.print-sheet-page`, ele acompanha a marca e
    pinta a barra (linhas 453, 458 e 459). Dentro da folha, o `PrintSheetGrid`
    já é um escopo. Não precisa declarar o `-ink-2`.
  - A story `Brand colours` do `PrintSheetGrid` prova o caso: só `-ink` e
    `-muted` num ancestral, e o `-ink-2` segue a marca.
  - A classe de preto e branco não deve ficar no mesmo elemento que a marca,
    porque aí quem decide é a ordem dos CSS. No caminho proposto ela fica na raiz
    do `PrintSheetGrid`, abaixo da marca.
- **Fragmentos de fora:** se o endpoint de alguma coleção desenha com
  `var(--print-view-ink)`, ele para de virar cinza. Há dois caminhos: trocar o
  nome lá, ou deixar um alias por um tempo no print-view,
  `.print-sheet-page{--print-view-ink:var(--storytype-print-ink);…}`.

### `layout/fragment-css.ts` (e o teste): apagar

- `import { adoptFragmentCss, splitFragment } from '@storytype/components/utils/print-fragment'`.
  Também saem de lá o tipo `SplitFragment` e o novo `ReleaseFragmentCss`.
- O import de `PrintCard.vue`, linhas 116–119, muda.
- No `PrintCard`, `createFragmentCssSet()` (com `sync` e `releaseAll`) pode
  substituir a contagem manual, se ele guarda mais de uma folha de estilo. A
  diferença em si é `planFragmentCssSync(held, wanted)`, pura.
- O atributo muda de `data-print-fragment-css` para `data-storytype-print-fragment`.
  A constante é `PRINT_FRAGMENT_STYLE_ATTRIBUTE`. Ele aparece em
  `PrintCard.test.ts:116` e em `SheetPage.test.ts:181`.
- `layout/fragment-css.test.ts` sai junto com o módulo. Os casos dele estão em
  `print-fragment.spec.ts`.

### `layout/art-scale.ts` (e o teste): apagar

- Em `PrintCard.vue:115`:
  `import { artScale, mmToPx } from '@storytype/components/utils/print-geometry'`.
  `PX_PER_MM` também sai de lá, se alguém usar.
- `layout/art-scale.test.ts` sai, porque os casos estão em `print-geometry.spec.ts`.
- Os tipos mudam: `ArtSize` continua com o mesmo nome; `Box` vira `PixelBox`.

### `module/sheet-css.ts`

- O que era geometria agora está no Storytype: `sheetCss(paper, cell, grid, classNames?)`
  (`@page`, página, grade, marcas e conteúdo da célula) e
  `sheetCellContentCss(cell, cellClass?)`.
- No print-view fica só o enfeite de tela: `html,body{background:#dfe4e8}`,
  `@media print{html,body{background:#fff}}` e
  `@media print{.print-toolbar{display:none!important}}`.
- Há duas diferenças pequenas no CSS da célula vazia: a cor passa de `#8b98a5`
  para `var(--storytype-print-muted,#5b6673)` (contraste, por causa do portão de
  acessibilidade, e acompanha a marca e o preto e branco), e a fonte `Inter`
  sai. Um fragmento embutido agora fica num invólucro `__fragment`, e a
  raiz dele preenche a célula (`width/height:100%`).

### `SheetPage.vue`: a folha vira `PrintSheetGrid`

`import PrintSheetGrid from '@storytype/components/templates/print-sheet-grid'`

- O `<component :is="'style'">` e todo o `<section class="print-page" v-for>…`
  são trocados por:
  ```vue
  <PrintSheetGrid :paper="paper" :cell="cell" :cells="gridCells"
    :crop-marks="cropMarks" :print-mode="printMode.printMode"
    :labels="{ empty: t('sheetCellEmpty'), frameTitle: t('sheetTitle'),
               doesNotFit: t('sheetError', { message: notFitReason }) }"
    @layout="onLayout" />
  ```
  `onLayout` guarda o número de páginas (`ready`) ou o motivo (`does-not-fit`,
  `layout.message`, o texto que o `computeSheetGrid` lançava) em `notFitReason`.
  Assim o aviso continua dizendo por que a célula não cabe.
- `gridCells`: os `{ cellKey, source }` de hoje, com a URL do fragmento trocada
  pelo HTML já buscado:
  `{ key: cellKey, source: s.kind === 'fragment' ? { kind: 'fragment', html: fragments[s.url] ?? '' } : s }`.
  `frame` e `none` têm a mesma forma.
- `loadFragments` guarda o HTML cru. `splitFragment`, `adoptFragmentCss`,
  `releaseCss` e `dropCss` saem dela, porque o componente adota o CSS e o libera
  quando ninguém mais usa e quando é desmontado.
- O número de páginas da barra vem de `@layout`: `layout.status === 'ready' ? layout.pageCount : 0`.
  `computeSheetGrid` e `paginate` saem da página. O `try/catch` em volta deles
  vira o `does-not-fit` do evento, e o componente mostra um `role="alert"` com
  `labels.doesNotFit`.
- As classes da folha mudam: `print-page`, `print-grid` e `print-cell` passam a
  `storytype-print-page`, `storytype-print-grid` e `storytype-print-cell`
  (`PRINT_SHEET_GRID_CLASS_NAMES`). Isso importa nos testes e em qualquer CSS de
  fragmento que use essas classes.
- A classe de preto e branco vai para a raiz do `PrintSheetGrid`. A barra (só de
  tela, não sai no papel) não fica mais cinza, a não ser que o print-view deixe
  também `printMode.printModeClass` na `.print-sheet-page`; nesse caso, a marca
  tem que ir mais acima (veja "Variáveis CSS").

### `shared/sheet-cell.ts`: fica

`cellSource` depende do contrato (`IPrintSettings`, `renderUrlTemplate`) e
continua no print-view. O `CellSource` dele é a URL a buscar
(`{ kind: 'fragment', url }`); o `PrintCellSource` do Storytype é o que vai na
célula (`{ kind: 'fragment', html }`). A conversão é a de `gridCells`, acima.
