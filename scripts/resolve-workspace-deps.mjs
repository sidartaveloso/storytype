#!/usr/bin/env node
/**
 * Troca, nos pacotes que o release publica, cada dependencia `workspace:` pela
 * versao que esta sendo publicada, como o `pnpm publish` faria:
 *
 *   workspace:*       -> 0.6.0
 *   workspace:^       -> ^0.6.0
 *   workspace:~       -> ~0.6.0
 *   workspace:^0.5.0  -> ^0.5.0
 *
 * Quem publica aqui e o @semantic-release/npm, com `npm publish`, e o npm deixa
 * `workspace:*` literal no tarball: o pacote sairia ininstalavel. E o mesmo
 * problema do alias `storytype` (veja sync-alias-dep.mjs), agora no
 * `@storytype/sounds-earshot`, que depende do `@storytype/sounds`.
 *
 * Roda no publishCmd do @semantic-release/exec, e o momento importa:
 * - depois do commit do release, que o @semantic-release/git faz no prepare. O
 *   repositorio continua com `workspace:`, e o lockfile, que grava
 *   `link:../sounds`, nao muda com versao nenhuma;
 * - antes do `npm publish`, porque o exec vem antes dos @semantic-release/npm
 *   na lista de plugins, e o semantic-release roda cada passo nessa ordem.
 *
 * Os pacotes sao os `pkgRoot` do @semantic-release/npm no .releaserc.json, e
 * todos saem com a versao do release. Uma dependencia `workspace:` para um
 * pacote que o release nao publica e erro: apontaria para uma versao que nao
 * existe no npm.
 *
 * O log vai para o stderr: o stdout do publishCmd e lido como JSON.
 *
 * Uso: node scripts/resolve-workspace-deps.mjs <versao>
 */
import { readFileSync, writeFileSync } from 'node:fs';

const FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies', 'devDependencies'];
const PREFIX = 'workspace:';

const version = process.argv[2];

if (!version) {
  fail('versao nao informada');
}

if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version)) {
  fail(`versao invalida: ${version}`);
}

const root = new URL('../', import.meta.url);
const releaseConfig = JSON.parse(readFileSync(new URL('.releaserc.json', root), 'utf8'));
const packages = releaseConfig.plugins
  .filter(plugin => Array.isArray(plugin) && plugin[0] === '@semantic-release/npm')
  .map(([, options]) => {
    const path = new URL(`${options.pkgRoot}/package.json`, root);
    return { path, manifest: JSON.parse(readFileSync(path, 'utf8')) };
  });
const released = new Set(packages.map(({ manifest }) => manifest.name));

for (const { path, manifest } of packages) {
  let changed = false;

  for (const field of FIELDS) {
    for (const [name, spec] of Object.entries(manifest[field] ?? {})) {
      if (!spec.startsWith(PREFIX)) {
        continue;
      }

      if (!released.has(name)) {
        fail(`${manifest.name} depende de ${name} (${spec}), que o release nao publica`);
      }

      const resolved = resolveRange(spec.slice(PREFIX.length));
      manifest[field][name] = resolved;
      changed = true;
      log(`${manifest.name}: ${field}.${name} ${spec} -> ${resolved}`);
    }
  }

  if (changed) {
    writeFileSync(path, `${JSON.stringify(manifest, null, 2)}\n`);
  }
}

function resolveRange(range) {
  if (range === '*' || range === '') {
    return version;
  }

  if (range === '^' || range === '~') {
    return `${range}${version}`;
  }

  return range;
}

function log(message) {
  console.error(`resolve-workspace-deps: ${message}`);
}

function fail(message) {
  log(message);
  process.exit(1);
}
