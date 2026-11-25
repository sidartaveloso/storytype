# @storytype/sounds

Sounds as source code. Each movement of an interface gets a sound chosen with
intent, and one layer decides when it plays, when it stays silent, and why.
No framework: use it from Vue, from anything else, or from plain TypeScript.

Português: [README.pt-BR.md](./README.pt-BR.md).

## Install

```bash
pnpm add @storytype/sounds
```

## The idea

- **A pack** says where each sound comes from: the URL of a file, or a
  **recipe** that synthesises it in code with the Web Audio API.
- **A map** says what each movement sounds like and why: its sounds (variants
  that take turns), its intent, its nature (`gesture` or `milestone`), what the
  screen shows at the same time, its gain and pitch, and the moments that are
  **silent on purpose**.
- **The layer** applies the rules, so every screen behaves the same:
  - nothing plays before the first interaction (`pointerdown` or `keydown`);
  - mute and volume are remembered (`localStorage`, under a key you choose);
  - with `prefers-reduced-motion`, gestures go quiet and milestones stay;
  - while a microphone listens, nothing plays;
  - the same movement twice within 90 ms plays once;
  - variants take turns, never the same twice in a row, drifting ±25 cents and
    ±1 dB so repeats feel alive;
  - `play()` returns what played, or why it stayed silent.

The layer and a catalogue of generic sounds live here. The map (which
movement plays which sound, in your domain's words) and your brand sounds
belong to your project.

## Usage

```ts
import { createBrowserSounds, SYNTHESIZED_SOUNDS, type SoundMap } from '@storytype/sounds';

type Movement = 'turn-page' | 'save';

const map: SoundMap<Movement> = {
  definitions: [
    {
      movement: 'turn-page',
      sounds: ['paper/turn-a', 'paper/turn-b'],
      intent: 'Paper under the fingers: light, never in the way.',
      nature: 'gesture',
      visualCue: 'The page turns.',
      gainDb: -12,
    },
    {
      movement: 'save',
      sounds: ['synth/success'],
      intent: 'It is kept: a short, warm confirmation.',
      nature: 'milestone',
      visualCue: 'A check mark and "Saved".',
      gainDb: -6,
    },
  ],
  silences: [{ moment: 'Typing', because: 'A sound per key would be noise.' }],
};

const sounds = createBrowserSounds<Movement>({
  pack: {
    ...SYNTHESIZED_SOUNDS,
    'paper/turn-a': '/sounds/paper-turn-a.mp3',
    'paper/turn-b': '/sounds/paper-turn-b.mp3',
  },
  map,
  storageKey: 'my-app.sounds',
});

sounds.play('turn-page'); // { kind: 'silent', reason: 'before-first-interaction' }
// …after the first click or key press:
sounds.play('save'); // { kind: 'played', requests: [...] }
```

`createBrowserSounds` wires the Web Audio engine, `localStorage`,
`prefers-reduced-motion` and the unlock on the first gesture. For tests, or
somewhere else, build the layer yourself with `createSoundLayer` and your own
`engine` and `storage` (`memoryStorage()` keeps preferences in memory).

## API

| Export | What it is |
| --- | --- |
| `createSoundLayer(options)` | The layer, with any engine and storage |
| `createBrowserSounds(options)` | The layer wired to the browser |
| `layer.play(movement, { notes? })` | Plays, or says why not (`PlayResult`); `notes` plays a cascade or an arpeggio, checked once |
| `layer.unlock()`, `layer.unlocked` | Lets the sound out (done for you on the first gesture) |
| `layer.mute()`, `layer.toggleMuted()`, `layer.setVolume()`, `layer.preferences()` | The state a mute button or a volume control binds to |
| `layer.subscribe(listener)` | Follows the preferences; returns the unsubscribe |
| `layer.setMicrophoneOpen(open)` | Silences everything while a microphone listens |
| `createWebAudioEngine(options)` | The engine: files fetched and decoded once; recipes called on each play |
| `SYNTHESIZED_SOUNDS` | 25 recipes, no files (see the catalogue below) |
| `EARSHOT_SOUNDS`, `earshotPack(url)` | 28 earshot clips, created by Leon Lin (MIT), files in `@storytype/sounds/files/earshot`; `url` maps a file name to where your app serves it |
| `EARSHOT_CREDIT`, `creditsFor(ids)` | The credit of the earshot clips, as data, and the credits of the sounds an app uses |
| `SOUND_LEVELS`, `preferencesForLevel`, `levelOfPreferences` | High, medium, low and off, for a level picker |
| `installUnlock(targets, layer)`, `browserStorage(window)`, `memoryStorage()` | The pieces `createBrowserSounds` is made of |

A recipe is a function that receives `{ context, destination, at, rate }`:
build your nodes, connect them to `destination` (which already carries the
loudness), start them at `at`, and multiply your frequencies by `rate`.

Two components of `@storytype/components` work with a layer: `SoundToggle`,
a ready mute button, and `SoundMap`, the map of an interface's sounds, to hear
and to review: each movement with its intent, its nature and what the screen
shows; groups, sequences of steps, the silences on purpose and the credits
(`creditsFor`); one button per sound and "Play all in sequence", the row that
sounds highlighted. The **Sounds** page of its Storybook is a `SoundMap` of
the whole catalogue, with the credits.

## The catalogue

**Synthesised in code** (`SYNTHESIZED_SOUNDS`, no file, no third-party
licence): `synth/tick`, `synth/pop`, `synth/chime`, `synth/success`, `synth/toggle-on`, `synth/toggle-off`, `synth/page-turn`, `synth/cloth-grab`, `synth/cloth-drag`, `synth/whoosh-turn`, `synth/thump-short`, `synth/swish-tap`, `synth/fall-slap`, `synth/whoosh-fall`, `synth/fall-side`, `synth/slap`, `synth/slide-down`, `synth/settle-soft`, `synth/double-knock`, `synth/hum-falling`, `synth/charge-spark`, `synth/ping-bright`, `synth/switch-amplify`, `synth/data-chirps`, `synth/boot-arpeggio`.

Ticks and pops for small steps; chimes and an arpeggio for milestones; cloth,
air, thumps and slaps for physical movements; hums, sparks, pings and chirps
for small electronics. Each one takes the gain and the pitch of the map.

**earshot clips** (`EARSHOT_SOUNDS`, `earshotPack`).

> **Credit.** These sounds were created by **Leon Lin** in
> [earshot](https://github.com/Leonxlnx/earshot) (MIT,
> [site](https://leonxlnx.github.io/earshot-site/)). The credit covers the
> earshot clips only: not the `SYNTHESIZED_SOUNDS`, nor any other sound of
> this package. It is also data: `EARSHOT_CREDIT` (author, work, licence,
> links and a ready line, "Sounds by Leon Lin, from earshot (MIT)"), on each
> clip as `credit`, and `creditsFor(ids)` gives the credits of the sounds an
> app actually uses, for its credits screen.

The clips: `hover_tick/detent`, `hover_tick/ping`, `pro_hover_tick/detent`, `pro_click/soft`, `pro_click/tink`, `pro_tap/soft`, `pro_tap/glass`, `toggle/on`, `toggle/off`, `toggle/latch`, `toggle/rocker`, `toggle/micro`, `swipe/paper`, `swipe/glide`, `pro_zip/down`, `pro_zip/down_warm`, `ui_pop/soft`, `ui_pop/boop`, `pro_pop/chirp`, `pro_pop/thup`, `pro_pop_in/deep`, `mallet/celesta`, `mallet/pluck`, `mallet/up4`, `notify/mid_wood`, `notify/mid_tine`, `pro_notify/ding_1822`, `pro_logo_sting/taps_tone`. Clips of
[earshot](https://github.com/Leonxlnx/earshot) 0.4.0, sounds made in code, under
the MIT licence, which ships in `files/earshot/LICENSE-EARSHOT.md`.
`pnpm --filter @storytype/sounds extract:earshot --cache <folder>` cuts them
again from earshot's site (needs ffmpeg).

```ts
// Copy node_modules/@storytype/sounds/files/earshot to public/sounds, then:
const pack = { ...SYNTHESIZED_SOUNDS, ...earshotPack(file => `/sounds/${file}`) };
```

## License

MIT
