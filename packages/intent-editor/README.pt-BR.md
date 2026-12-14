# @storytype/intent-editor

[English](./README.md) · [Português](./README.pt-BR.md)

O editor de um documento escrito por intenção: o `TaggedTextEditor` do
[`@storytype/components`](../components) guiado por uma sessão de escrita do
[`@prisma-intent/writing`](https://www.npmjs.com/package/@prisma-intent/writing).

É um pacote separado para que o `@storytype/components` não dependa do PRISMA
Intent. O projeto passa duas coisas: a sessão (com o modelo do documento
dentro) e como cada tipo de tag é desenhado.

## Instalação

```bash
pnpm add @storytype/intent-editor @storytype/components @prisma-intent/writing @prisma-intent/core
```

`@storytype/components`, `@prisma-intent/writing`, `@prisma-intent/core` e `vue`
são peers: a sessão é criada pelo projeto, com a cópia dele.

## Uso

```vue
<script setup lang="ts">
import '@storytype/components/styles';
import '@storytype/intent-editor/styles';
import { criarSessao } from '@prisma-intent/writing';
import type { TagStyleMap } from '@storytype/components';
import { INTENT_TEXT_EDITOR_LABELS_PT_BR, IntentTextEditor } from '@storytype/intent-editor';
import { shallowRef } from 'vue';
import { modelo } from './modelo';

// A sessão é um valor com métodos próprios: guarde-a num shallowRef.
const sessao = shallowRef(criarSessao(modelo));

// Uma entrada por tipo de `modelo.tipos`.
const desenho: TagStyleMap = {
  pessoa: { color: '#1d4ed8' },
  data: { color: '#0f766e', stroke: 'dashed' },
};
</script>

<template>
  <IntentTextEditor
    v-model:session="sessao"
    :tag-styles="desenho"
    :labels="INTENT_TEXT_EDITOR_LABELS_PT_BR"
    lang="pt-BR"
  />
</template>
```

## O que ele faz

| Da sessão | No editor |
| --- | --- |
| `estado.texto` | o texto |
| `estado.tags` | faixas marcadas |
| `estado.sugestoes` | sugestões: `Tab` marca, `Esc` recusa |
| `estado.partes` e `conferir()` | um chip na calha para cada parte: `✓` cumprida, `✗` não cumprida, `?` a confirmar, com o que falta ou excede na descrição |
| partes do modelo que o texto não tem | uma lista abaixo do texto |
| `modelo.tipos` | as opções da caixa de tag: cada tipo e cada valor que um atributo enumerado aceita |

| O que a pessoa faz | Operação da sessão |
| --- | --- |
| digita | `escrever` |
| escolhe uma tag para o trecho selecionado | `marcar` |
| escolhe outra tag sobre uma já marcada | `desmarcar` e `marcar` (dois passos de desfazer) |
| escolhe "Tirar a tag" | `desmarcar` |
| `Tab` / `Esc` numa sugestão | `aceitar` / `recusar` |
| desfazer / refazer | `desfazer` / `refazer` |

A operação que a sessão aceita sai em `update:session`, com a sessão seguinte.
A que ela recusa aparece abaixo do texto, com o que foi tentado e por quê, e
sai em `refusal`; a sessão fica como estava.

## Propriedades e eventos

| Propriedade | |
| --- | --- |
| `session` (`v-model:session`) | A `SessaoDeEscrita`. O modelo é `session.modelo`. |
| `tagStyles` | O desenho de cada tipo (`TagStyleMap`). O tipo do modelo que não está ali é avisado em `uncovered` e desenhado com o padrão. |
| `tagFor` | Monta a tag de um trecho (id e atributos) a partir do tipo escolhido. Padrão `defaultTagFor`. |
| `labels` | Os textos. Inglês por padrão; `INTENT_TEXT_EDITOR_LABELS_PT_BR` vem pronto. |
| `gutter`, `gutterReveal`, `shortcuts`, `hints`, `readonly`, `lang`, `spellcheck` | Repassadas ao `TaggedTextEditor`. |

| Evento | |
| --- | --- |
| `update:session` | A sessão depois de uma operação aceita. |
| `refusal` | `{ attempt, failure }`: o que foi tentado e a `FalhaDaSessao`. |
| `uncovered` | Os tipos do modelo que `tagStyles` não desenha. |
| `select`, `announce` | Os do `TaggedTextEditor`. |

A tradução também é exportada como funções puras, para o projeto que quiser
outra tela sobre a mesma sessão: `sessionView`, `tagOffers`, `attemptOf`,
`applyAttempt`, `uncoveredTypes`, `tagStylesOf` e `refusalText`.

## O id de uma tag

A caixa de tag escolhe o tipo; o id vem de `tagFor`. Sem ela, o id é o do
objeto do mesmo tipo que o documento já cita com o mesmo texto ou, sem nenhum,
o texto em minúsculas, sem acentos e com `_` no lugar do que não é letra nem
dígito. A sessão não confere o id contra a `formaDoId` do tipo: o projeto que
precisar disso passa `tagFor`.

## O que ainda não está aqui

Abrir uma parte em volta de um trecho (`envolver`), dúvidas e pareceres, e as
portas da sessão (reconhecedor, avaliador, gerador): o projeto as chama e passa
ao editor a sessão que resulta.
