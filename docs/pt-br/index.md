---
layout: home

hero:
  name: Storytype
  text: "Componentes Vue 3 que você vê antes de instalar"
  tagline: "Uma prateleira de 60 componentes tipados, testados e acessíveis, o padrão que eles seguem e um CLI que confere esse padrão."
  image:
    src: /logo.svg
    alt: Storytype
  actions:
    - theme: brand
      text: "Ver os componentes"
      link: https://sidartaveloso.github.io/storytype/components/
      target: _self
    - theme: alt
      text: "Começar"
      link: /pt-br/guide/introduction
    - theme: alt
      text: "GitHub"
      link: https://github.com/sidartaveloso/storytype

features:
  - icon: 🧩
    title: "Uma prateleira, não um kit"
    details: "De um ponto de status a uma tela inteira: um editor de texto com tags, um livro cujas páginas viram, um celular simulado, folhas prontas para imprimir. Olhe antes de construir de novo."

  - icon: 🧪
    title: "Cada story é um teste"
    details: "Cada estado de cada componente tem uma story, e cada story roda num navegador de verdade, com conferência de acessibilidade. O que aparece na galeria é o que passou."

  - icon: 🔷
    title: "Tipos primeiro"
    details: "O contrato de um componente é o seu arquivo de tipos, escrito antes do componente: props entram, eventos saem, nada é buscado por fora."

  - icon: 📐
    title: "Um padrão só"
    details: "O Atomic Design diz onde o componente fica; cinco arquivos dizem do que ele é feito. Qualquer pessoa acha qualquer coisa."

  - icon: 🚀
    title: "Um CLI que confere"
    details: "Gere um componente no padrão, corrija os nomes de um projeto e dê nota a ele contra o padrão com um comando."

  - icon: 🔊
    title: "Som e intenção também"
    details: "Sons como código-fonte, com seus silêncios, e um editor que mostra o que ainda falta num documento: pacotes separados, mesma prateleira."
---

## Veja

A galeria é o Storybook da biblioteca, publicado junto com este site. Cada componente tem uma página com suas props, seus eventos e suas stories.

[![Abrir a galeria](/gallery/shelf.png)](https://sidartaveloso.github.io/storytype/components/)

[![UseCaseView](/gallery/use-case-view.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/04-templates-usecaseview--docs)

**UseCaseView** mostra onde está cada história de um produto, numa linha de estações.

[![ImageVariantsViewer](/gallery/image-variants-viewer.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-imagevariantsviewer--docs)

**ImageVariantsViewer** mostra uma imagem, suas variantes e seus filtros.

[![IntentTextEditor](/gallery/intent-text-editor.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-intenttexteditor--docs)

**IntentTextEditor** mostra as partes de um documento e o que ainda falta em cada uma.

[![SoundMap](/gallery/sound-map.png)](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-soundmap--docs)

**SoundMap** lista todos os sons de uma interface, com a intenção de cada um.

## Use um componente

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

Mais em [Componentes](/pt-br/guide/components).

## Use o CLI

```bash
npm install -g storytype

storytype generate atomo Avatar   # um componente no padrão
storytype normalize               # pastas em kebab-case, arquivos em PascalCase
storytype analyze                 # dá nota ao projeto contra o padrão
```

Mais no [guia do CLI](/pt-br/cli/).

## Pacotes

A biblioteca, o editor por intenção, os sons, o CLI e o padrão são pacotes separados no npm, todos na mesma versão. Veja [Pacotes](/pt-br/guide/packages).

## Saiba mais

- [Introdução](/pt-br/guide/introduction): o que o padrão pede e por quê
- [Início rápido](/pt-br/guide/quick-start): o CLI num projeto seu
- [Componentes](/pt-br/guide/components): como instalar e usar a biblioteca
- [Pacotes](/pt-br/guide/packages): o que é cada pacote
