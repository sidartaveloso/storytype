# @storytype/sounds-earshot

The [earshot](https://github.com/Leonxlnx/earshot) catalogue as files, for
[`@storytype/sounds`](../sounds): every sound earshot publishes, all at one
level, with the credits of who made each one. A package of its own so the
sound layer stays light: install this one when you want earshot's sounds.

Português: [README.pt-BR.md](./README.pt-BR.md).

> **Credit.** These sounds were created by **Leon Lin** in
> [earshot](https://github.com/Leonxlnx/earshot) (MIT,
> [site](https://leonxlnx.github.io/earshot-site/)). Some of them are made from
> recordings in the public domain (CC0 1.0): earshot keeps each recording as
> numbers and renders a new take, so no recording ships here, and those sounds
> also credit who recorded them. Every sound carries its credits as data
> (`credits`), and `creditsFor` gives the ones of the sounds an app uses.

## What is in it

- **925 sounds** in earshot's 11 groups: Interface (165), Film and motion
  (214), Everyday things (199), Kitchen (30), Animals (24), People (21),
  Vehicles (12), Weather and places (46), Games and action (100), Drums (45),
  Notes and loops (69).
- Every sound of earshot 1.0.0 as its site publishes it (922), and three
  members of earshot's bank the site leaves out, kept from earshot 0.4.0,
  whose site published them: `notify/m0` and `notify/m3` (cut at 1.8 s) and
  `pro_notify/ding_1822`. The bank is the same in both versions.
- 455 made from recordings in the public domain (558 recordings and
  collections credited); 49 loops of about 6 s.
- **One level**: every sound brought to -21 LUFS (integrated, EBU R128), never
  above a -1 dBFS true peak, so a map can mix them; MP3 (LAME VBR 4).
- 28.7 MB of MP3 in `files/`.

## Install

```bash
pnpm add @storytype/sounds @storytype/sounds-earshot
```

## Use

```ts
import { createBrowserSounds, creditsFor } from '@storytype/sounds';
import { EARSHOT_SOUNDS, earshotPack } from '@storytype/sounds-earshot';

const used = ['next/page', 'toggle/on'];

// Copy those files from node_modules/@storytype/sounds-earshot/files to
// public/sounds, then:
const sounds = createBrowserSounds({
  pack: earshotPack(file => `/sounds/${file}`, { ids: used }),
  map: {
    definitions: [
      {
        movement: 'open-note',
        sounds: ['next/page'],
        intent: 'A page turning: light, never in the way.',
        nature: 'gesture',
        visualCue: 'The note slides in.',
      },
    ],
  },
});

// The credits screen: Leon Lin, and who recorded what the app plays.
const credits = creditsFor(used, EARSHOT_SOUNDS);
```

| API | What it does |
|---|---|
| `EARSHOT_SOUNDS` | Every sound: its key (`id`), `earshotId`, `version` (the earshot that rendered it), `group`, `family`, `says` (earshot's words), `lengthS`, `loop`, `learned`, `file`, `sha256`, `gainDb` and `credits` |
| `earshotPack(url, { ids? })` | The catalogue as a pack for `@storytype/sounds`; `url` maps a file (`swipe-paper.mp3`) to where your app serves it; `ids` keeps it to the sounds your map plays |
| `EARSHOT_GROUPS`, `EARSHOT_LOUDNESS_LUFS` | earshot's groups, in its order, and the catalogue's level |
| `EARSHOT_CREDIT` | The credit every sound starts with: Leon Lin, earshot, MIT |

## Files and credits

- `files/*.mp3`: the sounds (their SHA-256 is in the data, and the tests check
  it).
- `files/LICENSE-EARSHOT.md`: the credit, where the files come from, and
  earshot's licence (MIT).
- `files/CREDITS-RECORDINGS.md`: every recording, who made it, its licence and
  the sounds made from it.

The **Sounds** area of the Storybook of `@storytype/components` has a page for
earshot: every sound by group and family, played one by one or in sequence,
with the credits.

## When earshot grows

```bash
pnpm --filter @storytype/sounds-earshot extract:earshot --cache <a folder>
```

It reads the version earshot's site publishes now, downloads its catalogue and
its sounds, and, from earshot's repository at the version's tag, the credits of
the recordings and the code of the sounds, to know which recordings each sound
is made from (a sound made from others names them in earshot's code; a figure
of notes plays a recorded marimba unless it names another voice). A sound made
from a recording that is not in the public domain is left out, and said. Every
sound already here stays: a new id comes in under its id, and a new take of an
id already here comes in beside it, as `id@version` (`swipe/paper@1.1.0`), so
the take a map uses never changes under it. New sounds are brought to the same
level (`--target` changes it, in LUFS). Running it twice changes nothing.

## License

MIT for the package. The sounds: earshot's MIT (`files/LICENSE-EARSHOT.md`);
the recordings they are made from: CC0 1.0.
