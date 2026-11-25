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

The map, the brand sounds and the files belong to your project (with their
licences). This package is the layer.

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
| `SYNTHESIZED_SOUNDS` | Recipes, no files: `synth/tick`, `synth/pop`, `synth/chime`, `synth/success`, `synth/toggle-on`, `synth/toggle-off`, `synth/page-turn` |
| `SOUND_LEVELS`, `preferencesForLevel`, `levelOfPreferences` | High, medium, low and off, for a level picker |
| `installUnlock(targets, layer)`, `browserStorage(window)`, `memoryStorage()` | The pieces `createBrowserSounds` is made of |

A recipe is a function that receives `{ context, destination, at, rate }`:
build your nodes, connect them to `destination` (which already carries the
loudness), start them at `at`, and multiply your frequencies by `rate`.

The `SoundToggle` of `@storytype/components` is a ready mute button for a
layer.

## License

MIT
