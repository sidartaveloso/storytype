# Task 040 — Selecionar tudo por etapas no editor de texto com tags: a tag, o bloco e depois o texto

Status: done
Type: feat
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-14). Com o cursor dentro de uma tag, Ctrl+A (Cmd+A) seleciona primeiro o trecho da tag; de novo, a tag que a contém (um nome dentro de um bloco de decisão); só com a mais externa já toda selecionada é que seleciona o texto inteiro. Fora de tag, seleciona tudo como sempre. Pronto quando: função pura com spec, atalho trocável, spec e story com play function do editor, gates verdes.

## Tasks

- [x] Função pura `widerSelection` em `utils/tagged-text`, com spec
- [x] Atalho `selectAll` (`Control+a`, `Meta+a`), trocável por `shortcuts`; o leitor de tela ouve o que foi selecionado (`labels.selectedTag`, com pt-BR)
- [x] Spec do editor e story "Select all by steps" com play function; abertura da página Docs
- [x] Gates: lint, typecheck, build, testes unitários e stories no Chromium com axe
- [x] Integrar no develop e publicar

## Notes

- Por que faz sentido: é o padrão de quem trabalha por unidade (o Notion seleciona o bloco e depois a página; o Google Sheets, a região e depois a planilha). Num documento com tags, o trecho da tag é a unidade natural.
- Etapas: a menor tag que contém a seleção e é maior que ela; com o cursor parado, a tag em que ele está (dentro ou logo no fim, como em `spanAt`). Sugestões contam como tags. Sem nenhuma, o texto inteiro.
- O "Selecionar tudo" do menu do navegador não passa pelo teclado: continua selecionando tudo de uma vez.
- Concluída em 2026-12-14: integrada na `develop`, promovida para a `staging` (tag `task-040`) e publicada no `@storytype/components` 1.3.1, com a story na galeria no ar.
