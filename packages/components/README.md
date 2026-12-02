# @storytype/components

Battle-tested Vue 3 components following the **Storytype** standard.
Componentes Vue 3 validados seguindo o padrão **Storytype**.

This library consolidates components evolved over years of production projects,
refactored to meet the Storytype standard: **Atomic Design** + **Container /
Presentation**, fully typed with TypeScript and documented live in Storybook.

---

## Installation

```bash
pnpm add @storytype/components quasar @lucide/vue
```

## Requirements

- Vue `3.5+`
- Quasar `2+`
- `@lucide/vue` `1+` (peer: the icons of `PlaybackControls` and of the examples)
- Node `20.11.1+` / pnpm `10.33+`

## Usage

Way of the figures:

```ts
import { Button } from '@storytype/components';
```

Layer-scoped imports (one entry per component folder, kebab-case):

```ts
import Avatar from '@storytype/components/atoms/avatar';
import PrintSheet from '@storytype/components/templates/print-sheet';
import '@storytype/components/styles';
```

## Utilities

Pure TypeScript, no Vue — usable from a server rendering static HTML as well
as from a Vue page.

### `utils/print-geometry`

The arithmetic of putting N physical items on a sheet for a print shop:
`PAPERS` (`a4`, `a3`) and `resolvePaper('100x150')`, `computeSheetGrid(paper,
cell, maxColumns?)` (how many cells of art + bleed + frame fit — throws when
none does), `paginate(items, perPage)`, `pageRuleCss(paper)` (the literal
`@page` rule), `cropMarksCss(cell)` / `cropMarksHtml()` (marks on the cut line,
outside the bleed), `sheetPageCss(paper)` and `sheetGridCss(paper, cell, grid)`.

```ts
import { PAPERS, computeSheetGrid, paginate } from '@storytype/components/utils/print-geometry';

const sticker = { widthMm: 70, heightMm: 100, bleedMm: 3, frameMm: 4 };
const grid = computeSheetGrid(PAPERS.a4, sticker); // 2×2, 84×114mm cells
const pages = paginate(items, grid.perPage);
```

The `PrintSheet` template (`templates/print-sheet`) is the Vue face of the same
geometry: a sheet in mm with margin, bleed and crop marks `'inside'` or
`'outside'` the bleed.

`sheetCellContentCss(cell)` is how what goes in a cell fills it (an inlined
fragment, an iframe or an empty placeholder, inset by bleed + frame), and
`sheetCss(paper, cell, grid)` is the whole composed sheet in one stylesheet:
`@page`, pages, grid, crop marks and cell content. Every CSS builder takes the
class names (`SheetClassNames`) so it can fit an existing stylesheet.
`mmToPx(mm)` and `artScale(art, box)` fit art drawn in mm into a box in px — a
card, a preview — never above 1.

### `utils/print-fragment`

A printable fragment is one item's markup (an `<article>`, not a document) with
its own `<style>`. `splitFragment(html)` takes the style out;
`adoptFragmentCss(css)` puts one copy of each distinct stylesheet in
`document.head`, however many items use it, and returns the function that
releases it — the last one to release removes it. `createFragmentCssSet()`
holds the stylesheets one owner needs right now: `sync(styles)` adopts the new
ones and releases those no longer listed, `releaseAll()` lets go of them all.
The difference itself is `planFragmentCssSync(held, wanted)`, pure.

### `composables/use-print-mode`

`usePrintMode({ storageKey? })`: colour or black and white, remembered in
`localStorage` (key `storytype-print-mode`; a storage that throws is ignored),
and `print()`. `printModeClass` is `storytype-print-bw` in black and white:
it redefines `--storytype-print-ink`, `--storytype-print-ink-2` and
`--storytype-print-muted` to greys, so whatever prints with them turns grey.
The colour defaults are neutral and have no weight (`:where(:root)`); set your
brand (`-ink`, `-muted`) on `:root` or an ancestor, and the class on the
printed element. `-ink-2`, a shade of `-ink`, is derived again on every element
with the class `storytype-print-scope` (`PrintSheetGrid` already has it), so it
follows the brand set above; to use another shade, set `-ink-2` on that element
itself. The variables and
the class live in `@storytype/components/styles` — importing the composable
alone does not bring them.

```ts
import { usePrintMode } from '@storytype/components/composables/use-print-mode';
import '@storytype/components/styles';
```

### The composed sheet: `PrintSheetGrid`

`PrintSheetGrid` (`templates/print-sheet-grid`) puts N items on paper for a
print shop: `paper`, `cell` (`CellGeometry`) and `cells`, each a `key` and a
source — `{ kind: 'fragment', html }` (inlined, its CSS adopted once),
`{ kind: 'frame', url }` (the item's page in an iframe) or `{ kind: 'none' }`.
The `content` slot draws a cell any other way. `cropMarks` (default `true`),
`maxColumns`, `printMode` (`'color'` | `'bw'`) and `labels`. It emits `layout`
with the grid and the page count, or `does-not-fit` with the reason. Where the
items come from is the caller's business. The screen-only colours are CSS
custom properties with a default: `--storytype-print-sheet-grid-notice-border`,
`-notice-bg`, `-notice-color` and `-page-shadow`; the empty cell uses
`--storytype-print-muted`.

```ts
import PrintSheetGrid from '@storytype/components/templates/print-sheet-grid';
import { PAPERS } from '@storytype/components/utils/print-geometry';
```

### `utils/earcon` and `utils/user-interaction`

The alarm sound, synthesized with the Web Audio API, no audio file:
`alarmPhase(elapsedMs)` (the phase by the time without acknowledgement: louder
and more frequent at 20 s, a siren at 60 s), `buildEarconSchedule` and
`buildSiren` (the schedules, testable without an `AudioContext`),
`playEarcon(ctx)` and `playSiren(ctx)`. `onUserInteraction(callback)` waits for
the first click, touch or key press, which is when the browser allows audio.

They back the tray panel: `AlarmAudio` (`atoms/alarm-audio`), `ErrorMessage`
(`atoms/error-message`), `ConnectionStatus` (`molecules/connection-status`),
`CounterPanel` (`organisms/counter-panel`) and `TrayBoardScreen`
(`templates/tray-board-screen`). Every visible text comes from the props, with
English defaults. The logo comes from `logoUrl`. The colors are CSS custom
properties, set on any ancestor: `--storytype-counter-panel-bg`, `-fg` and
`-alert`, and `--storytype-connection-status-success`, `-warning`, `-danger` and
`-info`. The panel is dark: its separators, labels and buttons are translucent
white.

```ts
import TrayBoardScreen from '@storytype/components/templates/tray-board-screen';
import '@storytype/components/styles';
```

## Player and book

`Icon` (`atoms/icon`) draws an icon component — the `@lucide/vue` icons, or any
component that takes `size` and `stroke-width` — at 18px with a 1.75 stroke by
default; without `ariaLabel` it is decorative. `Button` (`atoms/button`) is
`outline`, `primary` or `ghost`, `md` (40px) or `sm` (32px), with an optional
`icon` on the left; `pressed` marks the current choice of a group
(`aria-pressed`), and without slot text it becomes icon-only, named by
`ariaLabel`. `PlaybackControls` (`molecules/playback-controls`) puts previous,
start/pause/resume/replay (by the `state`) and next together with the position
(`3 of 10`); every text comes from `labels` and `formatPosition`.

`FlipBook` (`molecules/flip-book`) is a book open on one page or on two over
the spine, the leaf turning in 3D. The pages are image URLs; the open page is
the `page` prop, and dragging or swiping turns the leaf and emits `flip`; to a
distant page, the leaves pass one by one, within `maxPassageMs`. With
`binding: 'top'` the spine is at the top, as on a notepad or a wall calendar:
the pages stack, the leaf turns upwards and the vertical drag turns it. The
pure functions behind it — the geometry of the turn and `visiblePages` — are in
`utils/page-flip`. It is adapted from flipbook-vue (MIT); the licence sits next
to the component.

Sizes and colours are CSS custom properties, read with a default, so they can
be set on any ancestor or on the element itself: `--storytype-button-height`,
`-sm-height`, `-radius`, `-border-color`, `-bg`, `-hover-bg`, `-color`,
`-font-family`, `-font-size`, `-sm-font-size`, `-font-weight`,
`-letter-spacing`, `-transition`, `-primary-bg`, `-primary-hover-bg`,
`-primary-color`, `-pressed-bg`, `-pressed-border-color`, `-pressed-color` and
`-focus-color`; and `--storytype-playback-controls-position-color`,
`-position-font-size`, `-position-font-weight` and `-font-family`.

```ts
import { ChevronRight } from '@lucide/vue';
import Button from '@storytype/components/atoms/button';
import PlaybackControls from '@storytype/components/molecules/playback-controls';
import '@storytype/components/styles';
```

## Standard

Every component ships 5 files in its folder:

```
Avatar/
├── Avatar.vue        # template on top, <script setup lang="ts">
├── Avatar.types.ts   # AvatarType first, then Models/Props/Emits/Slots
├── Avatar.stories.ts # stories with play functions + live docs
├── Avatar.mock.ts    # generateMockData(): AvatarType
└── index.ts          # exports only
```

### Quality gate (every component)

1. **Docs with objective** — `parameters.docs.description.component` + a
   "Objetivo / Objective" story explaining purpose and when to use.
2. **Responsiveness** — stories at `mobile`, `tablet`, `desktop` viewports when
   the component is adaptable.
3. **Named slots** — customization points exposed as documented named slots in
   `.types.ts` (`[Nome]Slots`).
4. **Color via Quasar standard** — uses CSS custom props / `--q-*` palette,
   never hardcoded colors.
5. **Accessibility** — `pnpm test:a11y` (axe via `@storybook/test-runner`) runs
   before commit.

## Development

```bash
pnpm install
pnpm storybook     # local dev (http://localhost:6006)
pnpm validate      # analyze + unit + a11y + build
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT

---

## Português (PT-BR)

Biblioteca de componentes Vue 3 validados que consolidam componentes reais de
projetos anteriores segundo o padrão Storytype. Veja [README.pt-BR.md](README.pt-BR.md).
