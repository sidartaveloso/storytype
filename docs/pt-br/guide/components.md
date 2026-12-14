# Componentes

O `@storytype/components` é a biblioteca: 60 componentes Vue 3, de um ponto de status a uma tela inteira. A [galeria](https://sidartaveloso.github.io/storytype/components/) mostra todos eles, em todos os estados.

## Instalar

```bash
pnpm add @storytype/components
```

Vue 3.5 ou mais novo é a única coisa de que todo componente precisa. Os poucos feitos sobre o Quasar dizem isso na própria página da galeria.

## Usar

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

Importe a folha de estilo uma vez, na entrada da aplicação. Os componentes, seus tipos e as funções de apoio saem da raiz do pacote.

## O que um componente promete

- **Props entram, eventos saem.** Nenhum componente lê store, roteador ou rede: o projeto entrega os dados e ouve o que acontece. É por isso que cada um roda numa story sem nada por trás.
- **Tipos.** `Props`, `Emits` e `Slots` são exportados ao lado do componente, como `ConnectionStatusProps` e assim por diante.
- **As palavras são suas.** Todo texto que um componente mostra vem de uma prop `labels`, com padrão em inglês; a maioria traz também um conjunto em português.
- **A aparência é sua.** Cores, tamanhos e espaços são propriedades CSS, listadas na página do componente.
- **Teclado e leitor de tela.** Cada story passa por uma conferência de acessibilidade num navegador de verdade antes de ser publicada.

## Achar um

A galeria é arrumada do jeito que o padrão arruma um projeto:

| Nível | O que tem |
| --- | --- |
| [Átomos](https://sidartaveloso.github.io/storytype/components/?path=/docs/01-atoms-button--docs) | botão, ícone, tag, mensagem de erro, chave, imagem com ponto focal |
| [Moléculas](https://sidartaveloso.github.io/storytype/components/?path=/docs/02-molecules-flipbook--docs) | um livro cujas páginas viram, a caixa de tags, controles de reprodução, a moldura de celular, um SMS e um e-mail recebidos, uma barra de filtros |
| [Organismos](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-taggedtexteditor--docs) | o editor de texto com tags, o visualizador de imagem com variantes, o leitor de conteúdo, o aplicativo autenticador, o mapa de sons |
| [Templates](https://sidartaveloso.github.io/storytype/components/?path=/docs/04-templates-documentsheet--docs) | uma folha de documento, folhas para imprimir com sangria e marcas de corte, um painel de parede com contadores |

A primeira página da galeria tem uma busca pelo que o componente faz, e não só pelo nome.

## Faltou algum

Procure primeiro na galeria. Se não estiver lá, construa no seu projeto no mesmo padrão, com o `storytype generate`, e mande: um componente vem com seus tipos, seu spec e suas stories.
