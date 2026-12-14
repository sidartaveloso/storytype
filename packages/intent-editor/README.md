# @storytype/intent-editor

[English](./README.md) · [Português](./README.pt-BR.md)

The editor of a document written by intention: the `TaggedTextEditor` of
[`@storytype/components`](../components) driven by a writing session of
[`@prisma-intent/writing`](https://www.npmjs.com/package/@prisma-intent/writing).

It is a separate package so that `@storytype/components` does not depend on
PRISMA Intent. The project gives two things: the session (with the model of
the document in it) and how each type of tag is drawn.

## Installation

```bash
pnpm add @storytype/intent-editor @storytype/components @prisma-intent/writing @prisma-intent/core
```

`@storytype/components`, `@prisma-intent/writing`, `@prisma-intent/core` and
`vue` are peers: the session is created by the project, with its own copy.

## Usage

```vue
<script setup lang="ts">
import '@storytype/components/styles';
import '@storytype/intent-editor/styles';
import { criarSessao } from '@prisma-intent/writing';
import type { TagStyleMap } from '@storytype/components';
import { IntentTextEditor } from '@storytype/intent-editor';
import { shallowRef } from 'vue';
import { model } from './model';

// The session is a value with its own methods: keep it in a shallowRef.
const session = shallowRef(criarSessao(model));

// One entry per type of `model.tipos`.
const tagStyles: TagStyleMap = {
  person: { color: '#1d4ed8' },
  date: { color: '#0f766e', stroke: 'dashed' },
};
</script>

<template>
  <IntentTextEditor v-model:session="session" :tag-styles="tagStyles" lang="en" />
</template>
```

## What it does

| From the session | In the editor |
| --- | --- |
| `estado.texto` | the text |
| `estado.tags` | marked ranges |
| `estado.sugestoes` | suggestions: `Tab` marks, `Esc` dismisses |
| `estado.partes` and `conferir()` | a chip in the gutter for each part: `✓` fulfilled, `✗` not fulfilled, `?` to be confirmed, with what is missing or exceeding in its description |
| parts of the model the text does not have | a list under the text |
| `modelo.tipos` | the options of the tag box: each type and each value an enumerated attribute accepts |

| What the person does | Operation of the session |
| --- | --- |
| types | `escrever` |
| chooses a tag for a selection | `marcar` |
| chooses another tag on a marked one | `desmarcar` and `marcar` (two undo steps) |
| chooses "Remove the tag" | `desmarcar` |
| `Tab` / `Esc` on a suggestion | `aceitar` / `recusar` |
| undo / redo | `desfazer` / `refazer` |

An operation the session takes is emitted as `update:session`, with the next
session. One it refuses is shown under the text, with what was tried and why,
and emitted as `refusal`; the session stays as it was.

## Properties and events

| Property | |
| --- | --- |
| `session` (`v-model:session`) | The `SessaoDeEscrita`. The model is `session.modelo`. |
| `tagStyles` | The drawing of each type (`TagStyleMap`). A type of the model that is not there is told by `uncovered` and drawn as the default. |
| `tagFor` | Builds the tag of a stretch (id and attributes) from the type chosen. Default `defaultTagFor`. |
| `labels` | The texts. English by default; `INTENT_TEXT_EDITOR_LABELS_PT_BR` is ready. |
| `gutter`, `gutterReveal`, `shortcuts`, `hints`, `readonly`, `lang`, `spellcheck` | Passed on to `TaggedTextEditor`. |

| Event | |
| --- | --- |
| `update:session` | The session after an operation it took. |
| `refusal` | `{ attempt, failure }`: what was tried and the `FalhaDaSessao`. |
| `uncovered` | The types of the model `tagStyles` does not draw. |
| `select`, `announce` | Those of `TaggedTextEditor`. |

The translation is also exported as plain functions, for a project that wants
another screen over the same session: `sessionView`, `tagOffers`, `attemptOf`,
`applyAttempt`, `uncoveredTypes`, `tagStylesOf` and `refusalText`.

## The id of a tag

The tag box chooses the type; the id comes from `tagFor`. Without it, the id is
that of the object of the same type the document already cites with the same
text or, with none, the text in lower case, without accents and with `_` in the
place of what is not a letter or a digit. The session does not check the id
against the `formaDoId` of the type: a project that needs it gives `tagFor`.

## Not here yet

Opening a part around a stretch (`envolver`), questions and opinions, and the
ports of the session (recognizer, evaluator, generator): the project calls
them and gives the editor the session that results.
