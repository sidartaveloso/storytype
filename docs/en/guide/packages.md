# Packages

Storytype is a few packages on npm, all published in the same version. Install only what you use.

| Package | Install it when |
| --- | --- |
| [`@storytype/components`](https://www.npmjs.com/package/@storytype/components) | you want the components |
| [`@storytype/intent-editor`](https://www.npmjs.com/package/@storytype/intent-editor) | a document has parts to fulfil and you want the editor to show them |
| [`@storytype/sounds`](https://www.npmjs.com/package/@storytype/sounds) | your interface has sounds, or should |
| [`@storytype/sounds-earshot`](https://www.npmjs.com/package/@storytype/sounds-earshot) | you want a ready catalogue of sounds as files |
| [`storytype`](https://www.npmjs.com/package/storytype) | you want the CLI |
| [`@storytype/core`](https://www.npmjs.com/package/@storytype/core) | you want the standard as documents |

## @storytype/components

The library. See [Components](/guide/components) and the [gallery](https://sidartaveloso.github.io/storytype/components/).

## @storytype/intent-editor

The text editor of the library, driven by a writing session of `@prisma-intent/writing`. The session says what the document must have: its parts, the kinds of tag each part asks for. The editor shows the text with its tags, a chip beside each part saying whether it is fulfilled, not fulfilled or waiting for an opinion, the parts the text does not have yet, and why an operation was refused.

```bash
pnpm add @storytype/intent-editor @storytype/components @prisma-intent/writing @prisma-intent/core
```

It is a separate package so that the library does not depend on PRISMA Intent. [See it in the gallery](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-intenttexteditor--docs).

## @storytype/sounds

Sounds as source code, with no framework. A **pack** says where each sound comes from: a file, or a recipe that synthesises it. A **map** says what each movement of the interface sounds like and why, and which moments are silent on purpose. The **layer** applies the same rules on every screen: nothing plays before the first interaction, mute and volume are remembered, reduced motion silences gestures and keeps milestones, and `play()` tells what played or why it stayed silent.

```bash
pnpm add @storytype/sounds
```

[Hear the catalogue in the gallery](https://sidartaveloso.github.io/storytype/components/?path=/docs/sounds--docs).

## @storytype/sounds-earshot

The earshot catalogue as files for `@storytype/sounds`, every version, with the credits of who made each sound.

```bash
pnpm add @storytype/sounds-earshot
```

## storytype

The CLI, also published as `@storytype/cli`. See the [CLI guide](/cli/).

```bash
npm install -g storytype
```

## @storytype/core

The documents of the standard: the specification, the visual guide and the migration guide.
