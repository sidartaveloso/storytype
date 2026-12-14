<div align="center">

# Storytype

**A shelf of Vue 3 components you can see before you install, the standard they follow, and a CLI that checks it.**

[English](./README.md) · [Português](./README.pt-BR.md)

[![npm](https://img.shields.io/npm/v/@storytype/components?label=%40storytype%2Fcomponents)](https://www.npmjs.com/package/@storytype/components)
[![npm](https://img.shields.io/npm/v/storytype?label=storytype%20cli)](https://www.npmjs.com/package/storytype)
[![Release](https://github.com/sidartaveloso/storytype/actions/workflows/release.yml/badge.svg)](https://github.com/sidartaveloso/storytype/actions/workflows/release.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

**[Component gallery](https://sidartaveloso.github.io/storytype/components/)** · **[Documentation](https://sidartaveloso.github.io/storytype/)** · **[Quick start](https://sidartaveloso.github.io/storytype/guide/quick-start)**

[![The component gallery](./docs/public/gallery/shelf.png)](https://sidartaveloso.github.io/storytype/components/)

</div>

## What is here

Every project ends up writing the same status dot, the same error box, the same panel of counters. Storytype is three things that answer that:

- **A component library.** 60 Vue 3 components, from a status dot to a whole screen, each with its types, its unit tests and its stories. Every story is also a test that runs in a real browser, with an accessibility check.
- **A standard.** One way to lay out a component (types, component, spec, stories, mock) and to place it (atoms, molecules, organisms, templates, pages), so that anyone finds anything.
- **A CLI.** `storytype generate` writes a component in the standard, `storytype normalize` fixes names, and `storytype analyze` scores a project against it.

The library is the standard applied: read a component here to see what the standard asks for.

## See it

The gallery is the Storybook of the library, published from `main` on every release: **[sidartaveloso.github.io/storytype/components](https://sidartaveloso.github.io/storytype/components/)**

| | |
| --- | --- |
| [![UseCaseView](./docs/public/gallery/use-case-view.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/04-templates-usecaseview--docs) | [![ImageVariantsViewer](./docs/public/gallery/image-variants-viewer.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-imagevariantsviewer--docs) |
| **UseCaseView** — where each story of a product is, on a line of stations | **ImageVariantsViewer** — an image, its variants and its filters, with zoom and upload |
| [![IntentTextEditor](./docs/public/gallery/intent-text-editor.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-intenttexteditor--docs) | [![SoundMap](./docs/public/gallery/sound-map.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-soundmap--docs) |
| **IntentTextEditor** — a document with tags, whose parts say what is still missing | **SoundMap** — every sound of an interface, with its intent, to hear and review |

Also on the shelf: a text editor with tags and suggestions, a book whose pages turn, a content reader with a guide, a simulated phone that receives the SMS and the e-mail of a sign-up, an authenticator app, sheets ready to print with bleed and crop marks, and a wall panel of counters with an alarm.

## Use the components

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

Each component has a page in the gallery with its props, its events and what to copy. Components that depend on Quasar say so on their page; the others need only Vue.

## Use the CLI

```bash
npm install -g storytype

storytype generate atom Avatar      # a component in the standard, with types, spec and stories
storytype normalize                 # folders in kebab-case, files in PascalCase
storytype analyze                   # scores the project against the standard
```

`generate` takes `atom`, `molecule`, `organism`, `template` or `page`, in the singular or the plural, in English or in Portuguese. More in the [CLI guide](https://sidartaveloso.github.io/storytype/cli/).

## Packages

All published to npm under the same version.

| Package | What it is |
| --- | --- |
| [`@storytype/components`](https://www.npmjs.com/package/@storytype/components) | The component library. [Source](./packages/components) · [Gallery](https://sidartaveloso.github.io/storytype/components/) |
| [`@storytype/intent-editor`](https://www.npmjs.com/package/@storytype/intent-editor) | The text editor of the library driven by a writing session of `@prisma-intent/writing`: the parts of a document and what each one still lacks. [Source](./packages/intent-editor) |
| [`@storytype/sounds`](https://www.npmjs.com/package/@storytype/sounds) | Sounds as source code: one layer decides when a movement of the interface plays, when it stays silent and why. No framework. [Source](./packages/sounds) |
| [`@storytype/sounds-earshot`](https://www.npmjs.com/package/@storytype/sounds-earshot) | A catalogue of sounds as files for `@storytype/sounds`, with the credits of who made each one. [Source](./packages/sounds-earshot) |
| [`storytype`](https://www.npmjs.com/package/storytype) · [`@storytype/cli`](https://www.npmjs.com/package/@storytype/cli) | The CLI: `generate`, `normalize`, `analyze`. [Source](./packages/cli) |
| [`@storytype/core`](https://www.npmjs.com/package/@storytype/core) | The standard, as documents. [Source](./packages/core) |

## The standard in one screen

```
connection-status/
├── ConnectionStatus.vue          # the component: props in, events out
├── ConnectionStatus.types.ts     # Props, Emits and Slots, written first
├── ConnectionStatus.spec.ts      # unit tests
├── ConnectionStatus.stories.ts   # every state and every width, each one a test
├── ConnectionStatus.mock.ts      # made-up data for the stories and the tests
└── index.ts
```

- **Atomic Design** says where it goes: atoms, molecules, organisms, templates, pages.
- **Container and presentation** are kept apart: a page talks to stores and to the router; everything below it takes props and emits events, so it runs in a story with nothing behind it.
- **Types first.** The contract of a component is its `.types.ts`, written before the component.
- **Stories are tests.** Each state has a story, each story runs in Chromium with an accessibility check, and each component is shown in three widths.

The whole text is in [`padroes/estrutura-de-modulos.md`](./padroes/estrutura-de-modulos.md) and in the [guide](https://sidartaveloso.github.io/storytype/guide/introduction).

## Work on it

```bash
git clone https://github.com/sidartaveloso/storytype.git
cd storytype
pnpm install

pnpm --filter @storytype/components storybook   # the gallery, on http://localhost:6006
pnpm docs:dev                                   # the site, on http://localhost:5173
pnpm test                                       # unit tests and the stories in Chromium
```

```
storytype/
├── packages/
│   ├── components/      # @storytype/components and the gallery (Storybook)
│   ├── intent-editor/   # @storytype/intent-editor
│   ├── sounds/          # @storytype/sounds
│   ├── sounds-earshot/  # @storytype/sounds-earshot
│   ├── cli/             # @storytype/cli
│   ├── storytype/       # storytype, the short name of the CLI
│   └── core/            # @storytype/core
├── docs/                # the site (VitePress, English and Portuguese)
├── padroes/             # the standard this repository follows
└── TASKS/               # one file per task, with what was done and why
```

Node and pnpm versions are in [`.tool-versions`](./.tool-versions). Commits follow [Conventional Commits](https://www.conventionalcommits.org/): a `fix:` or a `feat:` that reaches `main` publishes a new version of every package and of the site, gallery included.

## Contribute

Issues and pull requests are welcome. **A pull request points to `develop`**, not to `main`. A new component comes with its types, its spec and its stories; `storytype generate` writes the skeleton.

This repository follows the three-branch flow of [taskin](https://github.com/sidartaveloso/taskin/blob/develop/docs/FLUXO-DE-GIT.md):

| Branch | What it is | Who writes |
| --- | --- | --- |
| `develop` | integration: the everyday commits | maintainers; pull requests come here |
| `staging` | what will be released, one commit per task, tagged `task-NNN` | who releases |
| `main` | what was released; reaching it publishes the packages and the site | only at a release, by fast-forward from `staging` |

Only maintainers create tasks (the files in `TASKS/`); from outside, open an issue. The steps of promoting and releasing are in [RELEASE.md](./RELEASE.md).

## License

[MIT](./LICENSE). Created and maintained by [Sidarta Veloso](https://github.com/sidartaveloso).
