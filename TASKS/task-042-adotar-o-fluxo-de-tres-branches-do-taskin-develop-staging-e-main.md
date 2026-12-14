# Task 042 — Adotar o fluxo de três branches do taskin: develop, staging e main

Status: in-review
Type: chore
Assignee: sidartaveloso

## Description

Decisão de Sidarta Veloso (2026-12-14). O Storytype é público e a versão e o changelog saem das mensagens dos commits que chegam à `main`. Até a 1.2.0 a `develop` entrava inteira na `main`, com os commits do dia a dia. Passa a valer o fluxo do guia do taskin (`docs/FLUXO-DE-GIT.md`, caso "repositório público"): `develop` (integração), `staging` (o que vai ser lançado, um commit por task) e `main` (o que foi lançado, por fast-forward).

Pronto quando: a `staging` existe a partir da `main`, com as tasks que a `develop` tem à frente promovidas, uma por commit, com a tag `task-NNN`; o fluxo está escrito no README e no `RELEASE.md`; as branches estão protegidas. O lançamento (levar a `staging` à `main`) fica fora desta task.

## Tasks

- [x] Fluxo escrito no README (inglês e português) e no `RELEASE.md`, com o que é próprio daqui
- [x] A prévia do Pages roda também na `staging`
- [x] O release dispara também por mudança em `packages/intent-editor`
- [x] `staging` criada a partir da `main`, com as tasks 039, 040, 038, 041 e 042 promovidas
- [x] Rulesets no GitHub

## Notes

- O que é próprio daqui, e o guia do taskin não cobre: o semantic-release escreve o commit `chore(release)` na `main`. Depois de cada lançamento a `staging` avança até a `main` por fast-forward, e a `develop` recebe a `main` por merge (como já foi feito na 1.2.0), para as versões dos `package.json` não ficarem para trás.
- Aqui os arquivos de `TASKS/` vão para a `staging` e para a `main`: a `main` já os tem desde o começo, e a conferência da promoção é a árvore da `staging` ficar igual à da `develop`.
- A 039 e a 040 entraram na `develop` em commits diretos, e a 038 em dois merges. Nenhuma cabe num `cherry-pick -m 1` só: cada uma é montada pelo intervalo dos seus commits.
- Promoção feita em 2026-12-14: seis commits sobre a 1.2.0 (uma anotação da task-036 e as tasks 039, 040, 038, 041 e 042), com as tags `task-038` a `task-042`. A árvore da `staging` ficou igual à da `develop`, e o `Verificar` e a prévia do Pages passaram nela.
- Rulesets: "branches principais" (as três não podem ser apagadas nem receber push forçado) e "staging só por quem lança" (só o administrador escreve na `staging`).
- A `main` ficou fora da segunda regra de propósito: o semantic-release escreve nela o commit do release com o `GITHUB_TOKEN` do workflow, e a regra o barraria. Para fechar a `main` do mesmo jeito, o release precisa enviar com uma credencial que entre na lista de exceção.
- Este arquivo foi atualizado na `develop` depois da promoção: chega à `staging` na próxima.
