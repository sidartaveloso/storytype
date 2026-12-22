# Task 047 — Leitor dos casos de uso: responsividade e o elenco, as faltas, a prioridade e os créditos que a visão atual mostra

Status: in-progress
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

- [x] Prova: teste que mostra o que falta no leitor (prioridade, elenco, faltas, créditos) e capturas de antes nas larguras do problema
- [x] Cenários, cartão do caso de uso e trilho das estações respondem à largura da coluna
- [x] Título do leitor com fundo, sem o conteúdo por baixo
- [x] Ordem de prioridade e painel do elenco no leitor, com as faltas e os créditos
- [x] Lint, `storytype analyze`, typecheck, testes e stories no Chromium; capturas de depois
- [x] Promover para a `staging` e lançar na `main`: publicada na 1.6.1

## Andamento

22/12/2026 — a prova entrou primeiro (commit `94892e3`): dois testes que falhavam e as capturas de antes. Depois, a correção:

- Os cenários, o cartão do caso de uso e o trilho das estações passam a responder à largura da coluna em que estão (consulta de contêiner `storytype-scenario`, 760 px), além da largura da janela, que continua valendo fora do leitor.
- O título do leitor ganhou fundo.
- No `ContentReader`, as colunas que rolam sozinhas seguram o que sai do fluxo dentro delas. Antes, um rótulo só para leitor de tela esticava a página e sobravam até 359 px de rolagem vazia.
- A linha de produção do leitor traz a ordem de prioridade e o painel do elenco, com as faltas, os arquivos de teste e o crédito dos retratos; o cartão do personagem leva à história. O slot `appearance` chega ao painel.
- O filtro da navegação passou a se chamar "Characters" / "Personagens", porque duas regiões com o nome "Cast" na mesma página reprovam na acessibilidade.
- A coluna do guia ficou com 320 px no leitor.

Capturas em `TASKS/assets/task-047`: `antes-*` e `depois-*` em 1190, 1000 e 390 px, e `depois-elenco-1190`.

Gates: lint (só o aviso antigo do `CardAction`), `storytype analyze` 91%, typecheck, build, 1183 testes de unidade e 507 stories no Chromium.

Fica como está, a decidir por Sidarta Veloso: em 390 px o título e a chamada ocupam cerca de 180 px presos no topo, e as fichas das histórias quebram em duas linhas quando a estação é estreita.

