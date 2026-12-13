# Task 027 — Leitor de conteúdo: navegação, conteúdo e guia do item em foco, com formatos de exibição

Status: in-progress
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-02): várias aplicações mostram conteúdo do mesmo jeito — a navegação das seções à
esquerda, o conteúdo no centro, à direita um guia que explica o item em foco, e no topo as chaves de leitura e as
ações. Muda a forma de exibir, não o conteúdo. Em vez de cada projeto ter a sua moldura, ela vem para o Storytype
como um leitor de conteúdo sem domínio, com o formato como propriedade. O que é do projeto (o conteúdo de cada item,
o texto do guia, as ações, a marca) entra por slots e dados.

O leitor serve tanto a quem só exibe quanto a quem age sobre o conteúdo: as ações do topo (pedir mudanças, assinar,
escrever por e-mail, imprimir) são do projeto e entram pelo slot de ações.

## Design

Nomes em inglês, no padrão do Storytype. Controles independentes (decisão de Sidarta Veloso, 2026-12-02):

- `format`: como o centro se apresenta.
  - `scroll` — os itens numa coluna contínua (a "rolagem única").
  - `sheets` — o conteúdo em folhas de papel sobre a mesa, com rodapé "Folha n de N", reduzidas para caber e
    impressas uma por página. Quem usa entrega as folhas já montadas (a paginação é do projeto).
  - `audio` — o tocador e a transcrição; cada item tem o instante em que começa, e o item em foco segue o áudio.
  - `stage` — o projeto desenha o centro (um livro, uma grade de quadros) e o leitor dá a moldura.
- `navigationVisible`: a barra de navegação da esquerda, visível ou não.
- `guideVisible`: o guia da direita, visível ou não.
- `simpleReading`: troca os termos marcados pela versão simples, quando o conteúdo a tem. Os termos usam o átomo
  `SimpleTerm`, que lê a chave do leitor.
- `focused`: o item em foco (`v-model`). Quem o conduz é a leitura (rolagem, clique, anterior/próximo) ou a
  reprodução (o áudio, ou o projeto, que passa o foco de fora).
- `scrollMode`: `page` (a janela rola) ou `areas` (navegação, centro e guia rolam cada um por si, em telas largas).

Peças:

- `atoms/simple-term` — `SimpleTerm`: o termo original ou o simples, conforme a leitura.
- `atoms/toggle-switch` — `ToggleSwitch`: a chave (`role="switch"`) das leituras.
- `molecules/reader-navigation` — `ReaderNavigation`: a lista de itens com número, título e subtítulo; o atual em
  destaque e centralizado na lista.
- `molecules/reader-guide` — `ReaderGuide`: o painel do item em foco, com anterior/próximo e a posição, o corpo que
  rola, o aviso no rodapé e o "voltar" de um detalhe aberto.
- `molecules/audio-transcript-player` — `AudioTranscriptPlayer`: tocar e pausar, ±15 s, velocidade, a barra de
  progresso e a transcrição que acompanha o áudio e deixa ir a uma fala.
- `organisms/content-reader` — `ContentReader`: a moldura com o topo, as três áreas, os formatos, o foco pela
  rolagem (linha de leitura, pausa durante a rolagem pedida, último item no fim da página), o estado no endereço
  (`#<item>&guide=0&simple=1&t=<s>`), as telas estreitas (navegação em gaveta; guia em folha de baixo ou logo
  abaixo do item) e a impressão.
- `utils/reading-focus` — o cálculo puro do item na linha de leitura e do estado no endereço.

## Critérios de aceite

1. Cada peça no padrão do Storytype: `.vue`, `.types.ts`, `.mock.ts`, `.spec.ts`, `.stories.ts` com play function,
   `index.ts`, e exportada no `src/index.ts`; textos visíveis por `labels`, com padrão em inglês.
2. As stories mostram os quatro formatos com o mesmo conteúdo de exemplo, as chaves (navegação, guia, leitura
   simples) e as telas estreitas.
3. O foco segue a leitura nos formatos lidos e o áudio no formato `audio`; anterior/próximo e a navegação levam ao
   item; o endereço guarda o item, o guia, a leitura simples e o ponto do áudio, e os restaura ao abrir.
4. Sem domínio de nenhum projeto: exemplos genéricos.
5. `pnpm validate` do `@storytype/components` verde (analyze, lint, typecheck, specs, stories no navegador, build).
6. README (en, pt-BR) com o leitor.

## Tasks

- [x] `utils/reading-focus`, com specs
- [x] `SimpleTerm` e `ToggleSwitch`
- [x] `ReaderNavigation` e `ReaderGuide`
- [x] `AudioTranscriptPlayer`
- [x] `ContentReader` com os formatos, o foco, o endereço, as telas estreitas e a impressão
- [x] README (en, pt-BR)
- [x] `pnpm validate`

## Notes

- Consumidores previstos: o Playboard (formato `stage` com os quadros e o livro, `scroll` com o texto) e projetos
  que exibem documentos e episódios em áudio. Cada um troca a moldura própria pelo leitor numa task no repositório
  dele, depois da publicação.

## Situação

- Implementado na `feat/task-027` (480828e): leitor com os quatro formatos, peças novas e README en/pt-BR.
- `pnpm validate` verde: analyze, lint, typecheck, specs, stories no Chromium (a11y) e build.
- Integrado na develop (64e7998), com o `pnpm validate` verde na develop: 389 specs, 214 stories, build.
- Falta: publicar nova versão do `@storytype/components` (merge na main dispara o release, só com o ok);
  depois, cada consumidor troca a moldura própria pelo leitor numa task no repositório dele.
