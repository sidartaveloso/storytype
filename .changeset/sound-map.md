---
'@storytype/components': minor
---

`SoundMap`: the map of an interface's sounds, to hear and to review. Give it a sound layer (such as one from `@storytype/sounds`) and the definitions of its map: each movement shows with its intent, its nature (gesture or milestone) and what the screen shows at the same time, with a button to hear it. Optional groups (each with its own button), sequences of steps (a step without a movement is silent on purpose), the silences and the credits of the sounds that came from someone else's work. "Play all in sequence" plays one sound every `interval`, the row that sounds highlighted (`aria-current`) and kept in view, at once with reduced motion; the same button stops it. Mute, volume and, when `v-model:reduced-motion` is bound, a reduced motion switch. `layout="grid"` for a catalogue; every text can be changed through `labels`; colours through `--storytype-sound-map-*`.
