# Components

`@storytype/components` is the library: 60 Vue 3 components, from a status dot to a whole screen. The [gallery](https://sidartaveloso.github.io/storytype/components/) shows every one of them, in every state.

## Install

```bash
pnpm add @storytype/components
```

Vue 3.5 or later is the only thing every component needs. The few that are built on Quasar say so on their page in the gallery.

## Use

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

Import the style sheet once, at the entry of the application. Components, their types and the helper functions come from the root of the package.

## What a component promises

- **Props in, events out.** No component reads a store, a router or the network: the project gives it data and listens to what happens. That is why each one runs in a story with nothing behind it.
- **Types.** `Props`, `Emits` and `Slots` are exported next to the component, as `ConnectionStatusProps` and so on.
- **Words are yours.** Every text a component shows comes from a `labels` prop with an English default; most ship a Brazilian Portuguese set too.
- **Looks are yours.** Colours, sizes and spacing are CSS custom properties, listed on the page of the component.
- **Keyboard and screen reader.** Each story passes an accessibility check in a real browser before it is published.

## Find one

The gallery is sorted the way the standard sorts a project:

| Level | What is there |
| --- | --- |
| [Atoms](https://sidartaveloso.github.io/storytype/components/?path=/docs/01-atoms-button--docs) | button, icon, tag, error message, toggle, image with a focal point |
| [Molecules](https://sidartaveloso.github.io/storytype/components/?path=/docs/02-molecules-flipbook--docs) | a book whose pages turn, the tag picker, playback controls, a phone frame, a received SMS and e-mail, a filter bar |
| [Organisms](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-taggedtexteditor--docs) | the text editor with tags, the image viewer with variants, the content reader, the authenticator app, the sound map |
| [Templates](https://sidartaveloso.github.io/storytype/components/?path=/docs/04-templates-documentsheet--docs) | a document sheet, sheets to print with bleed and crop marks, a wall panel of counters |

The first page of the gallery has a search by what the component does, not only by its name.

## Missing something

Look for it in the gallery first. If it is not there, build it in your project in the same standard, with `storytype generate`, and send it: a component comes with its types, its spec and its stories.
