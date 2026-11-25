# earshot sounds

Sounds created by **Leon Lin** in [earshot](https://github.com/Leonxlnx/earshot)
(MIT, <https://leonxlnx.github.io/earshot-site/>). This credit covers the clips in
this folder only.

The `.mp3` files in this folder are clips of the sounds of
[earshot](https://github.com/Leonxlnx/earshot) 0.4.0 (bank
`forge_v2r6+forge04r1+fit1+pluck1`), as published on the project's site
(<https://leonxlnx.github.io/earshot-site/>): one MP3 sprite per family, with the
start and the length of each sound in `data/sounds.json`. None of these sounds
comes from a recording: earshot makes them in code (DSP), and the site renders
them at 44.1 kHz, with the loudness levelled for the web. The `fit/*` sounds,
which come from recordings, are left out.

`scripts/earshot/extract-earshot.ts` makes this folder again: it downloads the
catalogue and the sprites, cuts each sound with ffmpeg's `atrim` and encodes it
as MP3 at 96 kbps, with no metadata. The list of sounds is `EARSHOT_SOUNDS`, in
`src/earshot/earshot.ts`.

```bash
pnpm --filter @storytype/sounds extract:earshot --cache <a temporary folder>
```

## The earshot licence

MIT License

Copyright (c) 2026 Leon Lin

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
