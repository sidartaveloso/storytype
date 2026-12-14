# Processo de Release Automatizado

Este projeto usa [semantic-release](https://semantic-release.gitbook.io/) para automatizar a publicação de pacotes no npm.

## Como Funciona

O processo de release é acionado automaticamente quando você faz push para a branch `main` com commits que seguem o padrão [Conventional Commits](https://www.conventionalcommits.org/).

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

### Desenvolvimento Normal

```bash
# 1. Crie uma branch para sua feature/fix
git checkout -b feat/nova-funcionalidade

# 2. Faça seus commits seguindo conventional commits
git commit -m "feat: adiciona comando para listar componentes"
git commit -m "test: adiciona testes para novo comando"

# 3. Suba para o GitHub e crie PR
git push origin feat/nova-funcionalidade

# 4. Após aprovação, faça merge para main
# O semantic-release será acionado automaticamente!
```

### O que Acontece Automaticamente

Quando você faz merge para `main`:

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

Após o merge, acompanhe:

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
