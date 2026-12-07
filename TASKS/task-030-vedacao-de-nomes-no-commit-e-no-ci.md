# Task 030 — Vedação de nomes no commit e no CI

Status: in-progress
Type: chore
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-04), depois que nomes privados entraram num commit da task-029. O Storytype é público e hoje não tem nenhum bloqueio no commit. Adotar o padrão Vedação de nomes do @devix-tecnologia/padroes (docs/nomes-vedados.md), a partir da 0.2.0: o @devix-tecnologia/padroes como dependência de desenvolvimento, o lefthook com padroes nomes-vedados --stage no pre-commit e --mensagem no commit-msg, e o passo --ci no workflow com o segredo NOMES_VEDADOS. Aproveitar para pôr o gitleaks no pre-commit e no CI, como os outros repositórios públicos. Bloqueada até a 0.2.0 do padroes estar no npm (a publicação é de Sidarta). Com a lista desta máquina, os arquivos atuais passam sem achado; o histórico ainda cita nomes privados num commit de 2026-12-04, e reescrevê-lo ou não é decisão de Sidarta.

## Tasks

- [ ] Task 1
- [ ] Task 2
- [ ] Task 3

## Notes

Add any relevant notes or links here.
