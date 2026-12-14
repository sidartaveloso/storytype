# Processo de Release Automatizado

Este projeto usa [semantic-release](https://semantic-release.gitbook.io/) para automatizar a publicação de pacotes no npm.

## Como Funciona

O processo de release é acionado automaticamente quando a `staging` chega à `main`, com commits que seguem o padrão [Conventional Commits](https://www.conventionalcommits.org/).

### Tipos de Commit e Versionamento

- `fix:` → Patch release (0.0.x)
- `feat:` → Minor release (0.x.0)
- `BREAKING CHANGE:` ou `!` → Major release (x.0.0)

### Exemplos de Commits

```bash
# Patch release (bug fix)
git commit -m "fix: corrige erro ao gerar componentes com caracteres especiais"

# Minor release (nova funcionalidade)
git commit -m "feat: adiciona suporte para temas customizados"

# Major release (breaking change)
git commit -m "feat!: remove suporte para Node.js 14

BREAKING CHANGE: Node.js 16+ agora é obrigatório"
```

## Configuração Inicial

### Pacotes publicados

Todos saem juntos, com a mesma versão, a do release:

- `@storytype/cli` - O CLI
- `storytype` - Alias do CLI, para facilitar a instalação
- `@storytype/sounds` - A camada de som
- `@storytype/sounds-earshot` - O catálogo do earshot, para o `@storytype/sounds`
- `@storytype/components` - Os componentes Vue
- `@storytype/intent-editor` - O editor por intenção, sobre o `@storytype/components` e o `@prisma-intent/writing`

Cada um tem um `@semantic-release/npm` no `.releaserc.json` e
`"publishConfig": { "access": "public" }` no `package.json`.

As dependências `workspace:` entre eles ficam assim no repositório. No publish,
`scripts/resolve-workspace-deps.mjs` troca cada uma pela versão do release, como
o `pnpm publish` faria (`workspace:*` vira a versão exata), porque o `npm publish`
as deixaria literais no tarball. O alias `storytype` tem o próprio script,
`scripts/sync-alias-dep.mjs`.

### Autenticação no npm: trusted publishing

O workflow publica pelo [trusted publishing](https://docs.npmjs.com/trusted-publishers/)
do npm (OIDC), sem token: a permissão `id-token: write` do `release.yml` e, em
cada pacote no npmjs.com, um trusted publisher do GitHub Actions com:

- Organization or user: `sidartaveloso`
- Repository: `storytype`
- Workflow filename: `release.yml`
- Environment: vazio
- Allowed actions: `npm publish`

Fica em npmjs.com → o pacote → **Settings** → **Trusted Publisher**.

### Pacote novo

O npm só aceita configurar o trusted publisher num pacote que já existe. Antes
do primeiro release de um pacote novo:

1. Inclua o pacote no `.releaserc.json` (um `@semantic-release/npm` e o
   `package.json` nos assets do `@semantic-release/git`) e no `release.yml`
   (`paths`, build e testes).
2. Com a sua conta do npm, num terminal, rode:

   ```bash
   pnpm reservar:npm
   ```

   Para cada pacote do `.releaserc.json` que ainda não existe no npm, o script
   publica uma reserva do nome (`0.1.0-stage`, com a tag `stage`). Depois liga o
   trusted publisher de cada pacote ao `release.yml` com `npm trust`; o que já
   estava configurado o npm responde com 409, e o script segue. Sem sessão no
   npm, ele abre o `npm login`. O código do 2FA é pedido pelo próprio script e
   reaproveitado enquanto o npm o aceitar. `--dry-run` mostra o que faria, sem
   escrever nada no npm.

   A reserva não pode ser `0.0.0-…`: o npm recusa a 0.0.0 e as pré-versões dela.
3. Rode o release em até 2 dias: o npm descarta o trusted publisher que não
   publicou nada nesse prazo.

## Workflow

### As três branches

O repositório segue o fluxo do [taskin](https://github.com/sidartaveloso/taskin/blob/develop/docs/FLUXO-DE-GIT.md) para repositório público.

| Branch | O que é | Como se escreve nela |
| --- | --- | --- |
| `develop` | integração, com os commits do dia a dia | a branch da task entra com merge commit: `chore: integra <branch> no develop (task-NNN: …)` |
| `staging` | o que vai ser lançado, um commit por task | promoção, com a mensagem final da task e a tag `task-NNN` |
| `main` | o que foi lançado | só no lançamento, por fast-forward da `staging` |

A versão e o `CHANGELOG.md` saem das mensagens dos commits da `staging`: um commit por task, com o tipo certo (`feat`, `fix`), sem misturar os dois.

### Promover uma task

```bash
git fetch origin
git switch staging && git merge --ff-only origin/staging
git cherry-pick -m 1 --no-commit <sha do merge da task na develop>
git commit -m "feat(components): o que a task entrega (task-NNN)"
git tag -a task-NNN -m "task-NNN"
git push --atomic origin staging task-NNN
```

- O merge da task se acha por `git log --first-parent --merges --grep "task-NNN" origin/develop`.
- Uma task que entrou na `develop` em mais de um merge, ou em commits diretos, não cabe num `cherry-pick -m 1`: use o intervalo dos commits dela (`git cherry-pick --no-commit <antes>..<último>`).
- Promova na ordem em que as tasks entraram na `develop`. Depois da última, `git diff origin/staging origin/develop` não mostra nada: é a conferência de que nada ficou para trás.
- No push, o `Verificar` e a prévia do Pages rodam na `staging`.

### Lançar

```bash
git fetch origin --tags
git switch main && git merge --ff-only origin/staging
git push origin main
```

O `--ff-only` é a conferência: se ele recusa, alguém escreveu na `main` fora do lançamento.

### Depois do lançamento

O semantic-release escreve na `main` o commit `chore(release): x.y.z [skip ci]`, com as versões e o `CHANGELOG.md`. Para o próximo fast-forward ser aceito e a `develop` não ficar com as versões antigas:

```bash
git fetch origin
git push origin origin/main:staging            # a staging avança até a main
git switch develop && git merge --ff-only origin/develop
git merge origin/main -m "chore: traz a main (release x.y.z) para a develop"
git push origin develop
```

### O que Acontece Automaticamente

Quando a `staging` chega à `main`:

1. ✅ GitHub Actions detecta o push
2. ✅ Instala dependências
3. ✅ Executa build do CLI
4. ✅ Roda todos os testes
5. ✅ Analisa commits desde o último release
6. ✅ Determina a nova versão (patch/minor/major)
7. ✅ Atualiza `package.json` com nova versão
8. ✅ Gera `CHANGELOG.md` automaticamente
9. ✅ Publica pacote no npm
10. ✅ Cria release no GitHub com notas
11. ✅ Faz commit das mudanças `[skip ci]`

## Verificação

Após o lançamento, acompanhe:

1. **GitHub Actions**: [https://github.com/sidartaveloso/storytype/actions](https://github.com/sidartaveloso/storytype/actions)
2. **NPM Package**: [https://www.npmjs.com/package/storytype](https://www.npmjs.com/package/storytype)
3. **GitHub Releases**: [https://github.com/sidartaveloso/storytype/releases](https://github.com/sidartaveloso/storytype/releases)

## Release Manual (Emergência)

O trusted publishing só vale dentro do workflow, então o release manual também
roda nele: em **Actions** → **Release** → **Run workflow**, na `main`
(`workflow_dispatch`). Serve, por exemplo, para repetir um release que parou no
meio do publish.

## Troubleshooting

### Erro: "ENONPMTOKEN", "404 Not Found" ou "403 Forbidden" no npm

- Confira o trusted publisher do pacote no npmjs.com (veja "Autenticação no npm")
- Pacote que ainda não existe no npm precisa do passo "Pacote novo"
- O `repository.url` do `package.json` precisa ser o deste repositório

### Release não foi criado

- Verifique se os commits seguem conventional commits
- Confirme que o push mudou algum dos `paths` do `release.yml` (os pacotes
  publicados, o próprio workflow ou o `.releaserc.json`)
- Veja os logs do GitHub Actions para detalhes

### Versão incorreta gerada

- Revise os tipos de commit usados
- `fix:` só gera patch, `feat:` gera minor
- Use `BREAKING CHANGE:` no corpo do commit para major

## Dicas

### Commitizen (Opcional)

Para facilitar commits convencionais, instale o commitizen:

```bash
pnpm add -D -w commitizen cz-conventional-changelog

# Adicione ao package.json:
{
  "config": {
    "commitizen": {
      "path": "cz-conventional-changelog"
    }
  }
}

# Use:
pnpm cz
```

### Dry Run

Teste o semantic-release sem publicar:

```bash
npx semantic-release --dry-run
```

## Referências

- [Semantic Release](https://semantic-release.gitbook.io/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [Keep a Changelog](https://keepachangelog.com/)
