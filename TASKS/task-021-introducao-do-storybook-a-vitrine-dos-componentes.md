# Task 021 — Introdução do Storybook: a vitrine dos componentes

Status: in-progress
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-11-25): uma página de introdução para o
Storybook do `@storytype/components`, escrita do ponto de vista de produto, com
quem desenvolve como cliente. Antes de criar um componente no próprio projeto,
quem desenvolve deve olhar o Storytype e pensar: "essa ferramenta já está na
minha caixa; em vez de desenvolver, vou usar ou melhorar".

A página explica a proposta (reaproveitar em vez de refazer, componentes
tipados, testados, acessíveis e documentados ao vivo, no mesmo padrão em todo
lugar) e mostra os componentes em miniatura, ao vivo, em três larguras, com um
clique levando às stories de cada um. Mostra também o que cada componente
deixa personalizar: as custom properties `--storytype-…`, a marca do Quasar e
os textos por props, com marcas inventadas aplicadas ao vivo.

## Design

Proposta, a confirmar na revisão:

- `Introduction.mdx`, a primeira página do Storybook, com a página feita em
  Vue (os componentes de lá são Vue) e embutida no MDX.
- O código da introdução fica em `packages/components/.storybook/introduction/`:
  é do Storybook, não da biblioteca, não entra no build nem conta como
  componente no `storytype analyze`.
- O catálogo se monta sozinho a partir das stories (`import.meta.glob` dos
  `*.stories.ts`): componente novo aparece na vitrine sem editar a introdução.
  A primeira story de cada componente é desenhada ao vivo
  (`composeStory`), em 375, 768 e 1200 px de largura, reduzida.
- O que é personalizável sai do próprio código: as custom properties
  `--storytype-…` lidas no `.vue` e o uso de componentes do Quasar (a cor da
  marca do Quasar).
- Marcas inventadas (nome, cores e um monograma) aplicadas ao vivo a
  componentes que aceitam marca.
- Componente que abre sobreposição (o diálogo) aparece num iframe; o que não
  tem nada visível (o alarme sonoro) aparece com uma nota.

Resoluções nas stories: a especificação já pede (§5.6, story `Mobile`; §9.6,
"Diferentes resoluções (quando houver responsividade)", com o padrão
`Responsividade` em 375, 768 e 1200 px). Esta task aplica o padrão às stories
dos componentes que ainda não o têm, com as larguras num lugar só.

## Tasks

- [x] Catálogo a partir das stories, com specs
- [x] Página: a proposta, os números, a vitrine e o "use ou melhore"
- [x] Personalização com marcas inventadas
- [x] Stories `Responsive` nos componentes que não têm
- [x] Introdução como primeira página do Storybook
- [x] Gates: biome, typecheck, specs, stories, build e `storytype analyze`

## Critérios de Aceitação

- [x] A introdução abre primeiro no Storybook e fala com quem desenvolve:
      a proposta, por que usar, como usar e como melhorar
- [x] Todos os componentes aparecem em miniatura, ao vivo, em três larguras,
      cada um com o link para as suas stories; componente novo entra sozinho
- [x] A página diz o que cada componente deixa personalizar, e marcas
      inventadas mostram a troca de marca ao vivo
- [x] Os componentes com responsividade têm a story `Responsive` nas três
      larguras
- [x] Nenhum nome de empresa, produto ou projeto de fora: as marcas são
      inventadas
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` limpos em
      `packages/components`; `storytype analyze` sem cair

## Dependencies

- Os componentes das tasks 019 e 020 entram na vitrine sozinhos quando
  chegarem à `develop`; as stories `Responsive` deles ficam com elas.

## Notes

- Fora de escopo: publicar o Storybook num endereço público.
- A página é Vue, embutida no `Introduction.mdx` por uma story escondida da
  barra lateral (`Introduction/Page`, com `!dev`), que também roda como teste
  no Chromium, com o portão de a11y. O catálogo lê as stories, os `.vue` e os
  `.types.ts` por `import.meta.glob`; a escolha da story (a `Default`, ou a
  primeira) e o modo de cada componente ficam em `showcase.ts`
  (`SHOWCASE_OVERRIDES`): o alarme sonoro como nota, o diálogo num iframe.
- As miniaturas ficam numa escala só por cartão, que faz as três larguras
  preencherem o cartão: os tamanhos relativos se mantêm.
- O que cada componente deixa personalizar sai do código: as custom
  properties `--storytype-…` do `.vue`, o uso de componentes do Quasar e as
  props de cor e de texto do `…Props` do `.types.ts`.
- Marcas inventadas: Lumora, Kestrel Labs, Bramble & Co. e Vantor Rail, mais
  o padrão do Storytype. Um spec confere o contraste AA de cada uma (texto
  branco na cor principal, texto do painel no painel, alerta na caixa de
  erro). O portão de a11y achou o vermelho de painel usado como texto na caixa
  de erro (2,49:1); cada marca ganhou um alerta para fundo claro.
- Stories `Responsive` (§9.6) em 11 componentes, por um auxiliar
  (`.storybook/responsive.ts`) que embrulha o `render` da story, com as
  larguras de `catalog.ts`. Ficam sem: `AlarmAudio` (nada visível),
  `AlertDialog` (a sobreposição se posiciona pela tela, não pela largura do
  contêiner; as stories `Responsivo…` com viewport ficam) e `PrintSheet` (a
  folha tem tamanho físico em mm).
- A verificar, fora desta task: o `RadioList` desenha o título como `h6` fixo,
  o que quebra a ordem dos títulos (`heading-order` do axe) na página em que
  entra; e as stories `Responsivo…` usam `viewport.defaultViewport`, que o
  Storybook 10 ainda aceita, com aviso de obsoleto (o novo é
  `globals.viewport`).
- Gates de 2026-11-25: `pnpm lint` (só o aviso antigo do `CardAction`),
  `pnpm typecheck`, `pnpm test` (178 specs e 115 stories no Chromium, com a
  introdução), `pnpm build`, `storytype analyze` em 96%, como antes, e o
  `normalize` sem nada a mudar.
