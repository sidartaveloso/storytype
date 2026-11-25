---
'@storytype/components': minor
---

Player and book components: `Icon` (draws an icon component, such as those of `@lucide/vue`, with a size and a stroke width; decorative unless it gets an `ariaLabel`), `Button` (`outline`, `primary` or `ghost`, `md` or `sm`, an optional icon, `pressed` for the current choice of a group, and an icon-only form named by `ariaLabel`), `PlaybackControls` (previous, start/pause/resume/replay by the `state`, next and the position, with every text from `labels` and `formatPosition`) and `FlipBook` (one page or two over the spine, the leaf turning in 3D; dragging or swiping turns it and emits `flip`). New utility `utils/page-flip`: the geometry of the turn and the pages shown together. The colours and sizes of `Button` and `PlaybackControls` come from `--storytype-button-…` and `--storytype-playback-controls-…` custom properties, set on any ancestor or on the element. `@lucide/vue` becomes a peer dependency.
