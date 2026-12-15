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

## Reader

`ContentReader` (`organisms/content-reader`) is one reading screen for
documents, reports, agreements, episodes and stories: the items on the left
(`ReaderNavigation`), the content in the middle, and on the right a guide
(`ReaderGuide`) that explains the item in focus in plain words. On top, the
switches of the reading and the actions of the project (`toolbar-start`,
`toolbar-end`: "ask for changes", "sign"). It has no domain: the project brings
the items, the content, the explanations and the actions through slots.

`format` says how the middle is shown; the items, the guide and the switches
stay the same:

| `format` | The middle | Slot |
|---|---|---|
| `scroll` | the items one after the other | `item` |
| `sheets` | numbered paper sheets on a desk, scaled to fit, printed one per page; the project paginates and marks anchors with `data-reader-item` | `sheet`, `cover` |
| `audio` | the player and the transcript (`AudioTranscriptPlayer`); the items are parts with a `start` and the focus follows the audio | `transcript-line` |
| `stage` | whatever the project draws (a book, a grid of frames) | `stage` |

Four independent states, each a `v-model`: `focused` (the item in focus),
`navigationVisible`, `guideVisible` and `simpleReading`. Every `SimpleTerm`
(`atoms/simple-term`) inside the reader follows `simpleReading` through
`composables/use-simple-reading`: it shows the plain version of a marked term,
and the other version stays in its `title`. `ToggleSwitch` (`atoms/toggle-switch`)
draws the switches.

- **Focus.** By scrolling, the item whose top crossed the reading line is in
  focus. The line rests at `readingLine` (0.35 of the visible height) and,
  near the ends of the scroll, sweeps the screen — from the top at the start,
  to the bottom at the end — so every item gets the focus, the short ones at
  the end of a short page too. At the end of the page, an item chosen in the
  navigation keeps the focus while it is on screen. A
  click on an item, the navigation and the arrows of the guide move it too;
  `conductor: 'playback'` leaves it to the project (or the audio). The `focus`
  event says what moved it.
- **Scroll.** `scrollMode: 'page'` scrolls the window, with the navigation and
  the guide stuck beside the content; `'areas'` makes each column scroll on its
  own on wide screens.
- **Address.** With `syncAddress`, the hash keeps the reading
  (`#<item>&guide=0&simple=1&t=42`) and restores it on open.
- **Narrow screens.** Under 1181 px the navigation becomes a drawer; under
  761 px the guide goes right under the item in focus (`mobileGuide: 'inline'`)
  or into a sheet from the bottom (`'sheet'`).
- **Print.** Only the content prints; in `sheets`, one sheet per page.

The pure rules behind it — the item on the reading line, the item playing at an
instant, the address — are in `utils/reading-focus`. Every text comes from
`labels` (and `audioLabels`), in English by default. Sizes and colours are
`--storytype-content-reader-*` custom properties.

```vue
<script setup lang="ts">
import ContentReader from '@storytype/components/organisms/content-reader';
import SimpleTerm from '@storytype/components/atoms/simple-term';
import '@storytype/components/styles';
</script>

<template>
  <ContentReader
    v-model:focused="focused"
    v-model:simple-reading="simple"
    :items="clauses"
    format="scroll"
    simple-reading-available
    sync-address
  >
    <template #toolbar-end><button>Ask for changes</button></template>
    <template #item="{ item }">
      <h2>{{ item.title }}</h2>
      <p><SimpleTerm term="The Contractor" simple="The studio" /> shall deliver…</p>
    </template>
    <template #guide="{ item }">{{ explanations[item.id] }}</template>
  </ContentReader>
</template>
```

## Guided tour

`GuidedTour` (`organisms/guided-tour`) shows a person, on the screen itself,
what each area is for: it lights up one area at a time, with a balloon that has
the title, one or more paragraphs, the position (`2 of 5`), back, next and
close. It waits for the person on every step: no automatic advance, no
countdown. Esc closes it; the arrows walk it.

The words come from the app, in a script per kind of person
(`GuidedTourScript`); the component has only its `labels` and
`formatPosition`, in English by default.

- **Steps.** `target` is a CSS selector; the heading right above it lights up
  with it. A step without a target shows the balloon in the middle; one whose
  target is not on the screen (or is hidden at this size) is skipped. `open`
  presses a button before the step, like the one of a menu that opens to show
  an item of it.
- **Screens.** A step with a `screen` other than the one being shown emits
  `navigate` (`{ screen, step }`); the app goes there, updates `screen`, and the
  tour goes on from that step. It works with the tour in the layout, or drawn by
  each screen.
- **First visit.** It opens on its own (on `script.startScreen`, when there is
  one), and the browser keeps that it was seen, under `guided-tour:<id>`.
  Whoever closes or finishes it does not get it again on their own;
  `v-model:open` or `start()` shows it again at any moment.
- **Living documentation.** `findMissingTourTargets(script, { screen, root })`
  lists the steps of a screen whose target, or whose button to press, is not on
  it. Called in the app's own tests, it fails when a screen changes and leaves
  the tour behind.

Colours are `--storytype-guided-tour-*` custom properties, over `--q-primary`.

```vue
<script setup lang="ts">
import GuidedTour from '@storytype/components/organisms/guided-tour';
import type { GuidedTourScript } from '@storytype/components';

const route = useRoute();
const router = useRouter();
const tourOpen = ref(false);
const script: GuidedTourScript = {
  id: 'onboarding-manager',
  startScreen: 'documents',
  steps: [
    { screen: 'documents', target: '[data-tour="documents"]', title: 'Your documents', text: 'The most recent first.' },
    { screen: 'settings', target: '[data-tour="notifications"]', title: 'Notifications', text: 'Choose what reaches you.' },
  ],
};
</script>

<template>
  <GuidedTour
    v-model:open="tourOpen"
    :script="script"
    :screen="String(route.name)"
    @navigate="router.push({ name: $event.screen })"
  />
</template>
```

```ts
// In the app's test of the documents screen:
expect(findMissingTourTargets(script, { screen: 'documents' })).toEqual([]);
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
