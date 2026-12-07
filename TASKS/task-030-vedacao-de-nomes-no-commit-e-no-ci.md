# Task 030 — Vedação de nomes no commit e no CI

Status: in-review
Type: chore
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-12-04), depois que nomes privados entraram num commit da task-029. O Storytype é público e hoje não tem nenhum bloqueio no commit. Adotar o padrão Vedação de nomes do @devix-tecnologia/padroes (docs/nomes-vedados.md), a partir da 0.2.0: o @devix-tecnologia/padroes como dependência de desenvolvimento, o lefthook com padroes nomes-vedados --stage no pre-commit e --mensagem no commit-msg, e o passo --ci no workflow com o segredo NOMES_VEDADOS. Aproveitar para pôr o gitleaks no pre-commit e no CI, como os outros repositórios públicos. Bloqueada até a 0.2.0 do padroes estar no npm (a publicação é de Sidarta). Com a lista desta máquina, os arquivos atuais passam sem achado; o histórico ainda cita nomes privados num commit de 2026-12-04, e reescrevê-lo ou não é decisão de Sidarta.

## Tasks

- [x] @devix-tecnologia/padroes ^0.2.0 e lefthook ^2 como dependências de desenvolvimento; `allowBuilds` do lefthook no pnpm-workspace.yaml, para o `pnpm install` instalar os ganchos
- [x] lefthook.yml: gitleaks e `padroes nomes-vedados --stage` no pre-commit, `--mensagem` no commit-msg
- [x] scripts/gitleaks-pre-commit.sh (o mesmo do devix-stack: binário ou Docker, falha se não varreu) e .gitleaks.toml
- [x] Workflow Verificar (push em main, develop e staging; pull request): nomes vedados com o segredo NOMES_VEDADOS e gitleaks no histórico inteiro
- [x] Segredo NOMES_VEDADOS no repositório (cadastrado por Sidarta em 2026-12-07; o Verificar conferiu sem achado)

## Notes

- Feito na feat/task-030 (c0ae986), integrado no develop (ecab803).
- Provado com um nome de mentira na lista: o pre-commit recusa o arquivo e o commit-msg recusa a mensagem, dizendo só arquivo, linha e identificador.
- Com a lista desta máquina, os arquivos versionados passam sem achado. O `--historico` aponta 7 commits que citam algum nome; reescrever o histórico ou não segue decisão de Sidarta.
- Gitleaks: o histórico tinha 21 achados da regra generic-api-key, todos falsos — os SHA-256 dos áudios no catálogo gerado do earshot (packages/sounds-earshot/src/data/earshot.ts), em sons com "key" no nome. A exceção vale só para esse arquivo e só para hashes hexadecimais de 64 caracteres.
- Primeira execução do Verificar no develop: verde; a vedação pulou porque o segredo ainda não existe.
- Quem já tem o checkout precisa de `pnpm install` depois do pull: os ganchos são compartilhados entre as worktrees, e sem o padroes instalado o commit é recusado.
