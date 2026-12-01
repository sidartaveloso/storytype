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

- [ ] Story que prova o problema no Chromium: um botão ao lado do livro de uma
      página só, e o ponto do botão é dele, não do livro
- [ ] O palco não recebe ponteiro; só as páginas visíveis recebem, e o arrasto
      segue funcionando
- [ ] Gates; conferir num site que usa o livro ao lado de uma barra lateral

## Critérios de Aceitação

- [ ] Com uma página só, o que está ao lado do livro recebe o clique e mostra o
      próprio cursor
- [ ] Arrastar a página continua virando a folha, nos dois sentidos e com a
      lombada em cima

## Notes

- Lançar a versão com a correção no npm é decisão de Sidarta Veloso.
