---
'@storytype/sounds': minor
---

New package: sounds as source code. A pack (each sound a file URL or a recipe synthesised with the Web Audio API) and a map (each movement of the interface with its sounds, intent, nature, visual cue, gain and pitch, plus the intentional silences) go into one layer that plays them with the same rules everywhere: nothing before the first interaction, mute and volume remembered, gestures quiet under reduced motion, silence while a microphone listens, repeats within 90 ms merged, variants taking turns with ±25 cents and ±1 dB of drift, and `play()` saying why it stayed silent. With the Web Audio engine, sound levels and the browser wiring (`createBrowserSounds`), and a catalogue of generic sounds: 25 synthesised in code (`SYNTHESIZED_SOUNDS`) and 28 clips of earshot 0.4.0 (MIT, licence included; `EARSHOT_SOUNDS`, `earshotPack`, files under `@storytype/sounds/files/earshot`). No framework dependency.
