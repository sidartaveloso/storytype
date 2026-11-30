#!/usr/bin/env bash
# Primeira publicacao de um pacote novo, para o release poder publica-lo por
# trusted publishing. Veja "Pacote novo" no RELEASE.md.
#
# O release publica pelo trusted publishing do npm (OIDC), sem token, e o npm so
# aceita configurar o trusted publisher num pacote que ja existe. Para cada
# pasta, este script:
#   1. publica um marcador, 0.0.0-bootstrap.0 com a tag `bootstrap`, so com o
#      nome, a licenca e o repositorio do pacote;
#   2. liga o trusted publisher do pacote ao release.yml deste repositorio;
#   3. marca o marcador como obsoleto.
# Se o pacote ja existe no npm, so faz o passo 2.
#
# A primeira versao de verdade sai pelo release, que precisa rodar em ate 2 dias:
# o npm descarta o trusted publisher que nao publicou nada nesse prazo.
#
# Roda com a sua conta do npm: o login e o 2FA acontecem no navegador, e nenhum
# token fica no repositorio. Usa o npm 12, porque o `npm trust` pede o 11.15.0 ou
# mais novo.
#
# Uso: bash scripts/npm-bootstrap.sh packages/sounds [packages/sounds-earshot ...]
set -euo pipefail

REPO=sidartaveloso/storytype
WORKFLOW=release.yml
BOOTSTRAP_VERSION=0.0.0-bootstrap.0

npm12() {
  npx --yes npm@12 "$@"
}

if [ "$#" -eq 0 ]; then
  echo "uso: bash scripts/npm-bootstrap.sh <pasta do pacote>..." >&2
  exit 1
fi

root=$(cd "$(dirname "$0")/.." && pwd)

if ! npm12 whoami >/dev/null 2>&1; then
  npm12 login
fi
echo "npm: publicando como $(npm12 whoami)"

for dir in "$@"; do
  manifest="$root/$dir/package.json"
  name=$(node -p 'require(process.argv[1]).name' "$manifest")

  if npm12 view "$name" name >/dev/null 2>&1; then
    echo "$name ja existe no npm: so o trusted publisher"
  else
    stage=$(mktemp -d)
    node - "$manifest" "$stage" "$BOOTSTRAP_VERSION" <<'NODE'
const { readFileSync, writeFileSync } = require('node:fs');
const [manifestPath, stage, version] = process.argv.slice(2);
const { name, license, repository, homepage } = JSON.parse(readFileSync(manifestPath, 'utf8'));
const marker = {
  name,
  version,
  description: `Placeholder for the first release of ${name}. Install the latest version.`,
  license,
  repository,
  homepage,
  publishConfig: { access: 'public' },
};
writeFileSync(`${stage}/package.json`, `${JSON.stringify(marker, null, 2)}\n`);
writeFileSync(
  `${stage}/README.md`,
  `# ${name}\n\nPlaceholder for the first release. Install the latest version of ${name}.\n`
);
NODE
    (cd "$stage" && npm12 publish --access public --tag bootstrap)
    rm -rf "$stage"
  fi

  npm12 trust github "$name" --repo "$REPO" --file "$WORKFLOW" --allow-publish --yes

  if npm12 view "$name@$BOOTSTRAP_VERSION" version >/dev/null 2>&1; then
    npm12 deprecate "$name@$BOOTSTRAP_VERSION" "Placeholder for the first release. Install the latest version."
  fi
done

echo
echo "Pronto. O trusted publisher de cada pacote:"
for dir in "$@"; do
  name=$(node -p 'require(process.argv[1]).name' "$root/$dir/package.json")
  echo "- $name"
  npm12 trust list "$name" || true
done
