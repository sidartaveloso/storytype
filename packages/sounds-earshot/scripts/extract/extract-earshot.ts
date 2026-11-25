/**
 * Brings the earshot catalogue up to the version its site publishes now:
 *
 *   pnpm --filter @storytype/sounds-earshot extract:earshot --cache <folder> [--target -21]
 *
 * It downloads the site's catalogue and every sound (into the cache, once),
 * and, from earshot's repository at the version's tag, the credits of the
 * recordings and the code of the sounds, to know which recordings each sound
 * is made from. A sound made from a recording that is not in the public
 * domain is left out, and said. Every sound already here stays: a sound the
 * site renders differently comes in beside it, under its id and version. The
 * bank members the site does not publish come from `sources/`. Each new
 * sound is brought to the catalogue's loudness (`--target`, in LUFS, never
 * above a -1 dBFS true peak) and encoded as MP3. It writes `files/`,
 * `files/CREDITS-RECORDINGS.md` and `src/data/earshot.ts`. Needs ffmpeg.
 */
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import type { EarshotData } from '../../src/catalogue/catalogue.types';
import {
  CREDITS_FILES,
  DESIGNS_FOLDER,
  designReferences,
  isPublicDomain,
  parseAliases,
  parseCredits,
  recordingsOf,
} from './credits.ts';
import type { Recording } from './extract.types';
import { encodeArguments, gainFor, measureArguments, parseLevel, TARGET_LUFS } from './level.ts';
import { type CatalogueSound, type IncomingSound, mergeCatalogue } from './merge.ts';
import { RETAINED } from './retained.ts';
import { CATALOGUE_PATH, parseSiteCatalogue, SITE_URL, soundPath } from './site.ts';
import { CREDITS_FILE, catalogueModule, DATA_FILE, recordingsMarkdown } from './write.ts';

const run = promisify(execFile);
const REPOSITORY = 'Leonxlnx/earshot';
const root = resolve(import.meta.dirname, '../..');
const filesFolder = join(root, 'files');
const sourcesFolder = join(root, 'sources');
const dataPath = join(root, 'src/data', DATA_FILE);

const option = (name: string): string | undefined => {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
};

async function fetchBytes(url: string): Promise<Buffer> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url);
    if (response.ok) return Buffer.from(await response.arrayBuffer());
    if (attempt >= 4 || response.status < 500) throw new Error(`${url}: HTTP ${response.status}`);
    await new Promise(done => setTimeout(done, 1000 * attempt));
  }
}

/** Fetches once into the cache; returns the path. */
async function cached(cache: string, name: string, url: string): Promise<string> {
  const path = join(cache, name);
  if (!existsSync(path)) {
    const bytes = await fetchBytes(url);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
  }
  return path;
}

const sha256 = (bytes: Buffer): string => createHash('sha256').update(bytes).digest('hex');

/** The catalogue already here, as sounds. */
async function existing(): Promise<{ data?: EarshotData; sounds: CatalogueSound[] }> {
  if (!existsSync(dataPath)) return { sounds: [] };
  const { EARSHOT_DATA: data } = (await import(dataPath)) as { EARSHOT_DATA: EarshotData };
  const sounds = data.sounds.map(
    ([key, group, says, lengthS, flags, file, sha, recordings, version, gainDb, sourceSha256]) => ({
      key,
      id: key.replace(/@.*$/, ''),
      group,
      says,
      lengthS,
      flags,
      file,
      sha256: sha,
      credits: recordings.flatMap(i => data.recordings[i] ?? []),
      version,
      gainDb,
      sourceSha256,
    })
  );
  return { data, sounds };
}

/** Runs `work` over the items, `width` at a time. */
async function pool<T>(items: readonly T[], width: number, work: (item: T) => Promise<void>) {
  let next = 0;
  await Promise.all(
    Array.from({ length: width }, async () => {
      while (next < items.length) await work(items[next++] as T);
    })
  );
}

async function main(): Promise<void> {
  const cache = option('cache');
  if (!cache)
    throw new Error('Usage: extract:earshot --cache <folder> [--target <LUFS>] [--ref <tag>]');
  const target = Number(option('target') ?? TARGET_LUFS);

  const site = parseSiteCatalogue(
    JSON.parse(
      await readFile(
        await cached(cache, 'sounds.json', new URL(CATALOGUE_PATH, SITE_URL).href),
        'utf8'
      )
    )
  );
  const ref = option('ref') ?? `v${site.version}`;
  const raw = (path: string): string =>
    `https://raw.githubusercontent.com/${REPOSITORY}/${ref}/${path}`;

  // Who made the recordings, and which recordings each sound is made of.
  const recordings: Recording[] = [];
  const aliases = new Map<string, string>();
  for (const file of CREDITS_FILES) {
    const markdown = await readFile(
      await cached(cache, `${ref}/${file.path}`, raw(file.path)),
      'utf8'
    );
    recordings.push(...parseCredits(markdown, file.kind));
    for (const [from, to] of parseAliases(markdown)) aliases.set(from, to);
  }
  const listing = JSON.parse(
    await readFile(
      await cached(
        cache,
        `${ref}/${DESIGNS_FOLDER}.json`,
        `https://api.github.com/repos/${REPOSITORY}/contents/${DESIGNS_FOLDER}?ref=${ref}`
      ),
      'utf8'
    )
  ) as { name: string }[];
  const modules: Record<string, string> = {};
  for (const { name } of listing.filter(entry => entry.name.endsWith('.py'))) {
    const path = `${DESIGNS_FOLDER}/${name}`;
    modules[name] = await readFile(await cached(cache, `${ref}/${path}`, raw(path)), 'utf8');
  }
  const references = designReferences(
    modules,
    new Set(site.sounds.map(sound => sound.id)),
    new Set(recordings.flatMap(recording => recording.designs))
  );

  // The sounds offered now: the site's, then the bank members it does not publish.
  const sources = new Map<string, string>();
  const incoming: IncomingSound[] = [];
  const leftOut: string[] = [];
  for (const sound of site.sounds) {
    const own = recordingsOf(sound.id, recordings, references, aliases);
    if ((sound.flags & 2) !== 0 && own.length === 0) {
      throw new Error(`${sound.id} is made from recordings that were not found`);
    }
    const closed = own.filter(recording => !isPublicDomain(recording.license));
    if (closed.length > 0) {
      leftOut.push(`${sound.id}: ${closed.map(r => `${r.credit.text} [${r.license}]`).join('; ')}`);
      continue;
    }
    const path = await cached(
      cache,
      `${site.version}/${soundPath(sound.id)}`,
      new URL(soundPath(sound.id), SITE_URL).href
    );
    sources.set(`${sound.id}@${site.version}`, path);
    const credits = [...new Map(own.map(r => [r.credit.url, r.credit])).values()];
    incoming.push({
      id: sound.id,
      group: site.groups[sound.group] ?? '',
      says: sound.says,
      lengthS: sound.lengthS,
      flags: sound.flags,
      version: site.version,
      sourceSha256: sha256(await readFile(path)),
      credits,
    });
  }
  const onSite = new Set(site.sounds.map(sound => sound.id));
  for (const kept of RETAINED.filter(sound => !onSite.has(sound.id))) {
    const path = join(sourcesFolder, kept.source);
    sources.set(`${kept.id}@${kept.version}`, path);
    incoming.push({ ...kept, sourceSha256: sha256(await readFile(path)), credits: [] });
  }

  // Merge, then level and encode what is new.
  const before = await existing();
  const plan = mergeCatalogue(before.sounds, incoming);
  const added: CatalogueSound[] = [];
  await mkdir(filesFolder, { recursive: true });
  await pool(plan.added, 4, async sound => {
    const source = sources.get(`${sound.id}@${sound.version}`) ?? '';
    const { stderr } = await run('ffmpeg', measureArguments(source), { maxBuffer: 1 << 24 });
    const gainDb = gainFor(parseLevel(stderr), target);
    const file = join(filesFolder, sound.file);
    await run('ffmpeg', encodeArguments(source, gainDb, file));
    added.push({ ...sound, gainDb, sha256: sha256(await readFile(file)) });
  });
  const order = new Map(incoming.map((sound, i) => [sound.id, i]));
  const sounds = [
    ...plan.kept,
    ...added.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0)),
  ];
  const groups = [...new Set([...(before.data?.groups ?? []), ...site.groups])];

  await mkdir(dirname(dataPath), { recursive: true });
  await writeFile(dataPath, catalogueModule({ targetLufs: target, groups, sounds }));
  await writeFile(join(filesFolder, CREDITS_FILE), recordingsMarkdown(sounds));

  process.stdout.write(
    [
      `earshot ${site.version} (${ref}): ${sounds.length} sounds in the catalogue, ${added.length} added, ${plan.changed.length} with a new take`,
      ...plan.changed.map(id => `  new take beside the one kept: ${id}@${site.version}`),
      `  made from recordings: ${sounds.filter(s => (s.flags & 2) !== 0).length}`,
      `  left out (a recording not in the public domain): ${leftOut.length}`,
      ...leftOut.map(line => `    ${line}`),
      '',
    ].join('\n')
  );
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
