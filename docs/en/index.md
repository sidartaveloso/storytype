---
layout: home

hero:
  name: Storytype
  text: "Vue 3 components you can see before you install"
  tagline: "A shelf of 60 typed, tested and accessible components, the standard they follow, and a CLI that checks it."
  image:
    src: /logo.svg
    alt: Storytype
  actions:
    - theme: brand
      text: "See the components"
      link: https://sidartaveloso.github.io/storytype/components/
      target: _self
    - theme: alt
      text: "Get started"
      link: /guide/introduction
    - theme: alt
      text: "GitHub"
      link: https://github.com/sidartaveloso/storytype

features:
  - icon: 🧩
    title: "A shelf, not a kit"
    details: "From a status dot to a whole screen: a text editor with tags, a book whose pages turn, a simulated phone, sheets ready to print. Look before you build it again."

  - icon: 🧪
    title: "Every story is a test"
    details: "Each state of each component has a story, and each story runs in a real browser with an accessibility check. What you see in the gallery is what passed."

  - icon: 🔷
    title: "Types first"
    details: "The contract of a component is its types file, written before the component: props in, events out, nothing reached from outside."

  - icon: 📐
    title: "One standard"
    details: "Atomic Design says where a component goes; five files say what it is made of. Anyone finds anything."

  - icon: 🚀
    title: "A CLI that checks"
    details: "Generate a component in the standard, fix the names of a project, and score it against the standard with one command."

  - icon: 🔊
    title: "Sound and intent too"
    details: "Sounds as source code, with their silences, and an editor that shows what a document still lacks: separate packages, same shelf."
---

## See it

The gallery is the Storybook of the library, published with this site. Every component has a page with its props, its events and its stories.

[![Open the gallery](/gallery/shelf.png)](https://sidartaveloso.github.io/storytype/components/)

[![UseCaseView](/gallery/use-case-view.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/04-templates-usecaseview--docs)

**UseCaseView** shows where each story of a product is, on a line of stations.

[![ImageVariantsViewer](/gallery/image-variants-viewer.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-imagevariantsviewer--docs)

**ImageVariantsViewer** shows an image, its variants and its filters.

[![IntentTextEditor](/gallery/intent-text-editor.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-intenttexteditor--docs)

**IntentTextEditor** shows the parts of a document and what each one still lacks.

[![SoundMap](/gallery/sound-map.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-soundmap--docs)

**SoundMap** lists every sound of an interface, with its intent.

## Use a component

```bash
pnpm add @storytype/components
```

```vue
<script setup lang="ts">
import '@storytype/components/styles';
import { ConnectionStatus, ErrorMessage } from '@storytype/components';
</script>

<template>
  <ConnectionStatus status="connected" />
  <ErrorMessage title="Upload failed" message="The file is over 20 MB." />
</template>
```

More in [Components](/guide/components).

## Use the CLI

```bash
npm install -g storytype

storytype generate atom Avatar   # a component in the standard
storytype normalize               # folders in kebab-case, files in PascalCase
storytype analyze                 # scores the project against the standard
```

More in the [CLI guide](/cli/).

## Packages

The library, the editor by intent, the sounds, the CLI and the standard are separate packages on npm, all in the same version. See [Packages](/guide/packages).

## Learn more

- [Introduction](/guide/introduction): what the standard asks for and why
- [Quick start](/guide/quick-start): the CLI in a project of yours
- [Components](/guide/components): how to install and use the library
- [Packages](/guide/packages): what each package is
