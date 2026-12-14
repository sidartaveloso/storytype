# Task 039 — Copiar com ou sem marcadores e mostrar ou esconder as marcas no editor de texto com tags

Status: done
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-14). O editor de texto com tags passa a copiar o trecho com ou sem os marcadores das tags, nos formatos que quem usa o componente deixar disponíveis (texto puro, texto com as tags entre colchetes, HTML com o desenho de cada tipo, dados para colar de volta). Dois controles separados: um para a cópia (com ou sem marcadores) e outro para a tela (mostrar ou esconder as marcas). Pronto quando: funções puras com spec, editor com specs e stories com play function, gates verdes, stories vistas no navegador.

## Tasks

- [x] Funções puras em `src/utils/tagged-text-copy`, com spec: o trecho com as tags entre colchetes, como HTML com o desenho de cada tipo e como dados (e a leitura de volta), e o conteúdo da área de transferência com ou sem marcadores
- [x] Editor: `copyMarkers` (cópia e recorte com ou sem marcadores), `copyFormats` (os formatos que quem usa deixa disponíveis) e `showMarkers` (mostrar ou esconder as marcas), separados; colar o que outro editor copiou com dados traz as tags (`paste-tags`)
- [x] `useTaggedText.addPasted`: as tags coladas entram com id novo, sem sobrepor as que já estão
- [x] Specs do editor e do composable; story "Copy and markers" com os dois controles e play function; abertura da página Docs
- [x] Gates: lint, typecheck, build, testes unitários e stories no Chromium com axe
- [x] Integrar no develop e publicar

## Notes

- Decidido com Sidarta (2026-12-14): quem usa o componente escolhe os formatos disponíveis; os controles separados são de cópia e de tela.
- Formatos (`TaggedCopyFormat`): `bracketed` (`[Person: Mara Voss]`, vai como texto simples e cola em qualquer lugar), `html` (cada tag com o preenchimento e o traço da tela, o nome do tipo no `title`; cola formatado em editor de documentos e e-mail) e `data` (`application/x-storytype-tagged-text+json`: o texto e as faixas, para outro editor destes colar de volta com as tags). Padrão: os três. Sem marcadores, só o texto puro, pela própria cópia do navegador.
- Só as tags marcadas vão nos colchetes e no HTML: a sugestão ainda não foi decidida, e copiada como tag ela parecia marcada (achado de Sidarta na revisão, 2026-12-14). Os dados levam as duas, cada uma com o seu estado.
- Tags que se aninham (um nome dentro de um bloco de decisão) saem aninhadas nos colchetes e no HTML; uma tag que a seleção corta pela metade vai com a parte copiada.
- Colar: com `data` em `copyFormats`, o que veio com dados entra como o texto dele (nunca o texto com colchetes que vai junto) e as tags saem em `paste-tags`, já na posição deste texto, com os ids que tinham lá; aceitar é do projeto (`useTaggedText.addPasted` dá ids novos e deixa de fora o que sobrepõe).
- `showMarkers: false` tira o desenho das tags e dos blocos e o cartão de sugestão; as tags continuam lá e a caixa de tag ainda abre. A calha não muda.
- Os dois controles são do projeto (propriedades); na story, dois `ToggleSwitch` acima do texto.
- Concluída em 2026-12-14: integrada na `develop`, promovida para a `staging` (tag `task-039`) e publicada no `@storytype/components` 1.3.1, com a story na galeria no ar.
