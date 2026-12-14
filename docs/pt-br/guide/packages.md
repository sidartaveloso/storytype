# Pacotes

O Storytype são alguns pacotes no npm, todos publicados na mesma versão. Instale só o que for usar.

| Pacote | Instale quando |
| --- | --- |
| [`@storytype/components`](https://www.npmjs.com/package/@storytype/components) | você quer os componentes |
| [`@storytype/intent-editor`](https://www.npmjs.com/package/@storytype/intent-editor) | um documento tem partes a cumprir e você quer que o editor as mostre |
| [`@storytype/sounds`](https://www.npmjs.com/package/@storytype/sounds) | sua interface tem sons, ou deveria ter |
| [`@storytype/sounds-earshot`](https://www.npmjs.com/package/@storytype/sounds-earshot) | você quer um catálogo pronto de sons em arquivos |
| [`storytype`](https://www.npmjs.com/package/storytype) | você quer o CLI |
| [`@storytype/core`](https://www.npmjs.com/package/@storytype/core) | você quer o padrão em documentos |

## @storytype/components

A biblioteca. Veja [Componentes](/pt-br/guide/components) e a [galeria](https://sidartaveloso.github.io/storytype/components/).

## @storytype/intent-editor

O editor de texto da biblioteca, guiado por uma sessão de escrita do `@prisma-intent/writing`. A sessão diz o que o documento precisa ter: as partes e os tipos de tag que cada parte pede. O editor mostra o texto com as tags, um chip ao lado de cada parte dizendo se ela está cumprida, não cumprida ou aguardando um parecer, as partes que o texto ainda não tem e por que uma operação foi recusada.

```bash
pnpm add @storytype/intent-editor @storytype/components @prisma-intent/writing @prisma-intent/core
```

É um pacote separado para a biblioteca não depender do PRISMA Intent. [Veja na galeria](https://sidartaveloso.github.io/storytype/components/?path=/docs/03-organisms-intenttexteditor--docs).

## @storytype/sounds

Sons como código-fonte, sem framework. Um **pacote de sons** diz de onde vem cada som: um arquivo, ou uma receita que o sintetiza. Um **mapa** diz como soa cada movimento da interface e por quê, e quais momentos ficam em silêncio de propósito. A **camada** aplica as mesmas regras em toda tela: nada toca antes da primeira interação, o mudo e o volume são lembrados, o movimento reduzido cala os gestos e mantém os marcos, e o `play()` devolve o que tocou ou por que ficou em silêncio.

```bash
pnpm add @storytype/sounds
```

[Ouça o catálogo na galeria](https://sidartaveloso.github.io/storytype/components/?path=/docs/sounds--docs).

## @storytype/sounds-earshot

O catálogo do earshot em arquivos para o `@storytype/sounds`, de todas as versões, com os créditos de quem fez cada som.

```bash
pnpm add @storytype/sounds-earshot
```

## storytype

O CLI, publicado também como `@storytype/cli`. Veja o [guia do CLI](/pt-br/cli/).

```bash
npm install -g storytype
```

## @storytype/core

Os documentos do padrão: a especificação, o guia visual e o guia de migração.
