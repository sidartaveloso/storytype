<div align="center">

# Storytype

**Uma prateleira de componentes Vue 3 que você vê antes de instalar, o padrão que eles seguem e um CLI que confere esse padrão.**

[English](./README.md) · [Português](./README.pt-BR.md)

[![npm](https://img.shields.io/npm/v/@storytype/components?label=%40storytype%2Fcomponents)](https://www.npmjs.com/package/@storytype/components)
[![npm](https://img.shields.io/npm/v/storytype?label=storytype%20cli)](https://www.npmjs.com/package/storytype)
[![Release](https://github.com/sidartaveloso/storytype/actions/workflows/release.yml/badge.svg)](https://github.com/sidartaveloso/storytype/actions/workflows/release.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

**[Galeria de componentes](https://sidartaveloso.github.io/storytype/components/)** · **[Documentação](https://sidartaveloso.github.io/storytype/pt-br/)** · **[Início rápido](https://sidartaveloso.github.io/storytype/pt-br/guide/quick-start)**

[![A galeria de componentes](./docs/public/gallery/shelf.png)](https://sidartaveloso.github.io/storytype/components/)

</div>

## O que tem aqui

Todo projeto acaba escrevendo o mesmo ponto de status, a mesma caixa de erro, o mesmo painel de contadores. O Storytype são três coisas que respondem a isso:

- **Uma biblioteca de componentes.** 60 componentes Vue 3, de um ponto de status a uma tela inteira, cada um com seus tipos, seus testes unitários e suas stories. Cada story é também um teste que roda num navegador de verdade, com conferência de acessibilidade.
- **Um padrão.** Um jeito só de montar um componente (tipos, componente, spec, stories, mock) e de guardá-lo (átomos, moléculas, organismos, templates, páginas), para qualquer pessoa achar qualquer coisa.
- **Um CLI.** `storytype generate` escreve um componente no padrão, `storytype normalize` corrige os nomes e `storytype analyze` dá nota a um projeto contra o padrão.

A biblioteca é o padrão aplicado: leia um componente daqui para ver o que o padrão pede.

## Veja

A galeria é o Storybook da biblioteca, publicado a partir da `main` a cada lançamento: **[sidartaveloso.github.io/storytype/components](https://sidartaveloso.github.io/storytype/components/)**

| | |
| --- | --- |
| [![UseCaseView](./docs/public/gallery/use-case-view.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/04-templates-usecaseview--docs) | [![ImageVariantsViewer](./docs/public/gallery/image-variants-viewer.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-imagevariantsviewer--docs) |
| **UseCaseView** — onde está cada história de um produto, numa linha de estações | **ImageVariantsViewer** — uma imagem, suas variantes e seus filtros, com zoom e envio |
| [![IntentTextEditor](./docs/public/gallery/intent-text-editor.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-intenttexteditor--docs) | [![SoundMap](./docs/public/gallery/sound-map.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-soundmap--docs) |
| **IntentTextEditor** — um documento com tags, cujas partes dizem o que ainda falta | **SoundMap** — todos os sons de uma interface, com a intenção de cada um, para ouvir e revisar |

Também estão na prateleira: um editor de texto com tags e sugestões, um livro cujas páginas viram, um leitor de conteúdo com guia, um celular simulado que recebe o SMS e o e-mail de um cadastro, um aplicativo autenticador, folhas prontas para imprimir com sangria e marcas de corte, e um painel de parede com contadores e alarme.

## Use os componentes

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
  <ErrorMessage title="O envio falhou" message="O arquivo passa de 20 MB." lang="pt-BR" />
</template>
```

Cada componente tem uma página na galeria com suas props, seus eventos e o que copiar. Os componentes que dependem do Quasar dizem isso na própria página; os outros só precisam do Vue.

## Use o CLI

```bash
npm install -g storytype

storytype generate atomo Avatar     # um componente no padrão, com tipos, spec e stories
storytype normalize                 # pastas em kebab-case, arquivos em PascalCase
storytype analyze                   # dá nota ao projeto contra o padrão
```

O `generate` aceita `atom`, `molecule`, `organism`, `template` ou `page`, no singular ou no plural, em inglês ou em português. Mais no [guia do CLI](https://sidartaveloso.github.io/storytype/pt-br/cli/).

## Pacotes

Todos publicados no npm, na mesma versão.

| Pacote | O que é |
| --- | --- |
| [`@storytype/components`](https://www.npmjs.com/package/@storytype/components) | A biblioteca de componentes. [Fonte](./packages/components) · [Galeria](https://sidartaveloso.github.io/storytype/components/) |
| [`@storytype/intent-editor`](https://www.npmjs.com/package/@storytype/intent-editor) | O editor de texto da biblioteca guiado por uma sessão de escrita do `@prisma-intent/writing`: as partes de um documento e o que ainda falta em cada uma. [Fonte](./packages/intent-editor) |
| [`@storytype/sounds`](https://www.npmjs.com/package/@storytype/sounds) | Sons como código-fonte: uma camada decide quando um movimento da interface toca, quando fica em silêncio e por quê. Sem framework. [Fonte](./packages/sounds) |
| [`@storytype/sounds-earshot`](https://www.npmjs.com/package/@storytype/sounds-earshot) | Um catálogo de sons em arquivos para o `@storytype/sounds`, com os créditos de quem fez cada um. [Fonte](./packages/sounds-earshot) |
| [`storytype`](https://www.npmjs.com/package/storytype) · [`@storytype/cli`](https://www.npmjs.com/package/@storytype/cli) | O CLI: `generate`, `normalize`, `analyze`. [Fonte](./packages/cli) |
| [`@storytype/core`](https://www.npmjs.com/package/@storytype/core) | O padrão, em documentos. [Fonte](./packages/core) |

## O padrão numa tela

```
connection-status/
├── ConnectionStatus.vue          # o componente: props entram, eventos saem
├── ConnectionStatus.types.ts     # Props, Emits e Slots, escritos primeiro
├── ConnectionStatus.spec.ts      # testes unitários
├── ConnectionStatus.stories.ts   # cada estado e cada largura, cada um um teste
├── ConnectionStatus.mock.ts      # dados inventados para as stories e os testes
└── index.ts
```

- O **Atomic Design** diz onde fica: átomos, moléculas, organismos, templates, páginas.
- **Contêiner e apresentação** ficam separados: a página fala com as stores e com o roteador; tudo abaixo dela recebe props e emite eventos, e por isso roda numa story sem nada por trás.
- **Tipos primeiro.** O contrato de um componente é o seu `.types.ts`, escrito antes do componente.
- **Stories são testes.** Cada estado tem uma story, cada story roda no Chromium com conferência de acessibilidade, e cada componente aparece em três larguras.

O texto inteiro está em [`padroes/estrutura-de-modulos.md`](./padroes/estrutura-de-modulos.md) e no [guia](https://sidartaveloso.github.io/storytype/pt-br/guide/introduction).

## Trabalhe nele

```bash
git clone https://github.com/sidartaveloso/storytype.git
cd storytype
pnpm install

pnpm --filter @storytype/components storybook   # a galeria, em http://localhost:6006
pnpm docs:dev                                   # o site, em http://localhost:5173
pnpm test                                       # testes unitários e as stories no Chromium
```

```
storytype/
├── packages/
│   ├── components/      # @storytype/components e a galeria (Storybook)
│   ├── intent-editor/   # @storytype/intent-editor
│   ├── sounds/          # @storytype/sounds
│   ├── sounds-earshot/  # @storytype/sounds-earshot
│   ├── cli/             # @storytype/cli
│   ├── storytype/       # storytype, o nome curto do CLI
│   └── core/            # @storytype/core
├── docs/                # o site (VitePress, inglês e português)
├── padroes/             # o padrão que este repositório segue
└── TASKS/               # um arquivo por task, com o que foi feito e por quê
```

As versões do Node e do pnpm estão em [`.tool-versions`](./.tool-versions). Os commits seguem [Conventional Commits](https://www.conventionalcommits.org/): um `fix:` ou um `feat:` que chega à `main` publica uma versão nova de todos os pacotes e do site, com a galeria.

## Contribua

Issues e pull requests são bem-vindos. **O pull request aponta para a `develop`**, e não para a `main`. Um componente novo vem com seus tipos, seu spec e suas stories; o `storytype generate` escreve o esqueleto.

Este repositório segue o fluxo de três branches do [taskin](https://github.com/sidartaveloso/taskin/blob/develop/docs/FLUXO-DE-GIT.md):

| Branch | O que é | Quem escreve |
| --- | --- | --- |
| `develop` | integração: os commits do dia a dia | mantenedores; os pull requests chegam aqui |
| `staging` | o que vai ser lançado, um commit por task, com a tag `task-NNN` | quem lança |
| `main` | o que foi lançado; chegar nela publica os pacotes e o site | só no lançamento, por fast-forward da `staging` |

Só mantenedores criam tasks (os arquivos de `TASKS/`); quem é de fora abre uma issue. Os passos de promover e de lançar estão no [RELEASE.md](./RELEASE.md).

## Licença

[MIT](./LICENSE). Criado e mantido por [Sidarta Veloso](https://github.com/sidartaveloso).
