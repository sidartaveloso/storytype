# Task 023 — Publicar os pacotes de som pelo release

Status: in-progress
Type: chore
Assignee: sidartaveloso

## Description

Pedido de Sidarta Veloso (2026-11-30): publicar no npm o que está pronto na
develop, pelo fluxo de release do repositório, com tudo atualizado e
funcionando.

Quem publica é o semantic-release, na `main` (`.releaserc.json` e
`.github/workflows/release.yml`), com uma versão só para todos os pacotes e o
npm autenticado por trusted publishing (OIDC), sem token. Os changesets em
`.changeset/` descrevem as mudanças, mas nenhum passo do release os consome.

O release ainda não conhece os dois pacotes novos da task-022:
`@storytype/sounds` e `@storytype/sounds-earshot`. O segundo depende do
primeiro por `workspace:*`, que o `npm publish` deixaria literal no tarball.

## Design

- **`.releaserc.json`:** um `@semantic-release/npm` para `packages/sounds` e
  outro para `packages/sounds-earshot`, antes dos componentes; os dois
  `package.json` entram nos assets do `@semantic-release/git`, para a versão
  ficar commitada como a do cli e a dos componentes.
- **Dependências de workspace:** `scripts/resolve-workspace-deps.mjs` troca,
  no passo de publish (depois do commit do release e antes do `npm publish`),
  cada `workspace:` dos pacotes publicados pela versão do release, como o
  `pnpm publish` faria (`workspace:*` vira a versão exata, `workspace:^` vira
  `^versão`). O commit do release fica com `workspace:*`, e o lockfile não
  muda.
- **Workflow:** os dois pacotes nos `paths`; build e testes deles antes dos
  componentes (os mocks do `SoundToggle` e do `SoundMap` tipam pelo `dist` do
  `@storytype/sounds`).
- **Trusted publishing:** o npm só aceita configurar o trusted publisher num
  pacote que já existe. `pnpm reservar:npm` (`scripts/reservar-nomes-no-npm.mts`,
  em TypeScript, a pedido de Sidarta Veloso, que não quer rodar `.sh`) reserva
  o nome de cada pacote novo do release com a `0.1.0-stage` (tag `stage`) e
  liga o trusted publisher de todos ao `release.yml` com `npm trust`, pedindo o
  código do 2FA uma vez. A reserva não pode ser `0.0.0-…`: o npm recusa a 0.0.0
  e as pré-versões dela. O npm do script é uma devDependency fixada na versão
  que o @semantic-release/npm já usa (11.18.0), para o release não mudar de
  npm. Só quem tem a conta do npm roda o script.
- **`RELEASE.md`:** os pacotes publicados e o passo a passo de um pacote novo.

## Tasks

- [x] Os dois pacotes no `.releaserc.json` e no workflow
- [x] Resolver as dependências `workspace:` no publish
- [x] `RELEASE.md` com os pacotes e o pacote novo
- [x] Gates sem cache
- [x] `pnpm reservar:npm`, ensaiado contra um npm de mentira (2FA, código
      reaproveitado, 409)
- [ ] Reserva e trusted publisher dos dois pacotes no npm (Sidarta)
- [ ] develop na main e release
- [ ] Os pacotes no npm, instaláveis

## Notes

- A próxima versão é a 0.6.0: 22 commits `feat` desde `release-v0.5.0`, nenhum
  breaking. Os cinco pacotes saem com ela.
- Gates sem cache (`pnpm exec turbo run lint typecheck build test --force`):
  21 de 21. No `npm pack` do npm 12, o `@storytype/sounds-earshot` tem 929
  arquivos e 29,5 MB, com `dist` e `files/CREDITS-RECORDINGS.md`.
- O fluxo deste repositório não tem `staging`: a branch da task entra na
  develop, e a develop entra na main para o release.
