# Task 025 — O livro de uma página só não cobre o que está ao lado dele

Status: pending
Type: fix
Assignee: sidartaveloso

## Description

Relatado por Sidarta Veloso (2026-11-30), num site que usa o `FlipBook` ao lado
de uma barra lateral: ao entrar no modo livro, a mão de arrastar aparece também
sobre a barra da esquerda, e o clique ali não funciona.

A causa: com uma página visível (a primeira, ou a capa), o `FlipBook`
centraliza a página deslocando o palco (`translateX`). O palco tem a largura de
duas páginas, e a metade vazia, onde ficaria a página da esquerda, sai da caixa
do livro (`overflow: visible`). Ela cobre o que está ao lado, recebe os cliques
(`pointer-events: auto`) e herda o cursor `grab`. Com duas páginas abertas, o
deslocamento some, e o problema também.

## Tasks

- [x] Story que prova o problema no Chromium: um botão ao lado do livro de uma
      página só, e o ponto do botão é dele, não do livro
- [x] O palco não recebe ponteiro; o livro (a raiz, debaixo das páginas) recebe
      o arrasto, que segue funcionando
- [x] Gates; conferir num site que usa o livro ao lado de uma barra lateral

## Critérios de Aceitação

- [x] Com uma página só, o que está ao lado do livro recebe o clique e mostra o
      próprio cursor
- [x] Arrastar a página continua virando a folha, nos dois sentidos e com a
      lombada em cima

## Notes

- Lançar a versão com a correção no npm é decisão de Sidarta Veloso.
- A correção: `.storytype-flip-book__stage` com `pointer-events: none`. As
  páginas já não recebiam ponteiro; agora o palco também não, e o livro recebe o
  arrasto pela raiz, que fica na caixa dele. A story `Beside other content`
  prova o problema (falhava antes da correção, com o palco no ponto do botão) e
  confere que arrastar a capa e soltar no meio ainda vira a folha, com o par
  aberto de volta ao centro.
- Conferido no site do Playboard, com o pacote local: logo depois de entrar no
  modo livro, a barra lateral recebe o clique e mostra o próprio cursor, e
  arrastar a página vira a folha.
- Achado no caminho: numa instalação nova (uma worktree, o CI), as stories nem
  carregavam (`aria-query` sem `elementRoles`): o Vite não pré-empacotava o
  `storybook/test`, e só um cache antigo no checkout principal escondia isso.
  O `vitest.storybook.config.ts` passa a incluí-lo em `optimizeDeps`.
- Gates de 2026-11-30, sem cache (`turbo run … --force`): 21 de 21.
