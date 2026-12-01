---
'@storytype/components': patch
---

`FlipBook`: with one page open (the cover, or the first page), the book slides its stage to centre the page, and the empty half went past the book, over what is beside it: it took the clicks and showed the drag cursor there. The stage now takes no pointer; the book still takes the drag. Also, `storybook/test` is pre-bundled for the story tests, so they load on a fresh install.
