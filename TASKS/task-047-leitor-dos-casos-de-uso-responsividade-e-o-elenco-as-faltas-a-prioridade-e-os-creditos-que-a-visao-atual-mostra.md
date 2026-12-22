# Task 047 — Leitor dos casos de uso: responsividade e o elenco, as faltas, a prioridade e os créditos que a visão atual mostra

Status: pending
Type: fix
Assignee: sidartaveloso

## Description

Reporte de Sidarta Veloso (2026-12-22), ao comparar o `UseCaseReader` com o `UseCaseView` no Storybook: "responsividade não ficou boa" e "não vi o elenco". As duas visões continuam existindo; o leitor precisa melhorar antes de poder substituir a outra.

O que acontece hoje no leitor:

- Perto de 1200 px de largura, com as três colunas, o meio fica com menos de 500 px e os cenários se espremem: os nomes das estações se sobrepõem e as fichas das histórias quebram uma letra por linha. Os cenários decidem o desenho pela largura da janela, e não pela largura da coluna em que estão.
- Abaixo de 1181 px, o título e a chamada ficam presos no topo sem fundo, e o conteúdo passa por baixo deles ao rolar.
- O leitor não mostra o que a visão atual mostra: a ordem de prioridade, o painel do elenco (de onde vem a ligação de cada personagem e em quantos arquivos de teste ele aparece), as faltas do elenco e o crédito dos retratos.

Pronto quando o leitor se lê bem de 390 px a 1440 px e traz, na linha de produção, a ordem de prioridade e o painel do elenco com as faltas e os créditos.

## Tasks

- [ ] Prova: teste que mostra o que falta no leitor (prioridade, elenco, faltas, créditos) e capturas de antes nas larguras do problema
- [ ] Cenários, cartão do caso de uso e trilho das estações respondem à largura da coluna
- [ ] Título do leitor com fundo, sem o conteúdo por baixo
- [ ] Ordem de prioridade e painel do elenco no leitor, com as faltas e os créditos
- [ ] Lint, `storytype analyze`, typecheck, testes e stories no Chromium; capturas de depois
- [ ] Promover para a `staging` e lançar na `main`
