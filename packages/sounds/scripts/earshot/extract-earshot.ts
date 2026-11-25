/**
 * Makes `files/earshot` again from earshot's site: downloads the catalogue
 * and the sprites into a cache folder, cuts each clip of EARSHOT_SOUNDS with
 * ffmpeg and encodes it as MP3. Needs ffmpeg on the PATH.
 *
 *   pnpm --filter @storytype/sounds extract:earshot --cache <folder>
 */
import { execFile } from 'node:child_process';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { EARSHOT_SOUNDS } from '../../src/earshot/earshot.ts';
import { CATALOGUE_PATH, extractionPlan, ffmpegArguments, SITE_URL } from './extraction.ts';
import type { SiteCatalogue } from './extraction.types.ts';

const run = promisify(execFile);
const target = resolve(import.meta.dirname, '../../files/earshot');

const option = (name: string): string | undefined => {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
};

async function download(path: string, destination: string): Promise<void> {
  const response = await fetch(new URL(path, SITE_URL));
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  await writeFile(destination, Buffer.from(await response.arrayBuffer()));
}

async function main(): Promise<void> {
  const cache = option('cache');
  if (!cache)
    throw new Error('Usage: extract:earshot --cache <folder for the catalogue and the sprites>');
  await mkdir(cache, { recursive: true });
  await mkdir(target, { recursive: true });

  const cataloguePath = join(cache, 'sounds.json');
  await download(CATALOGUE_PATH, cataloguePath);
  const catalogue = JSON.parse(await readFile(cataloguePath, 'utf8')) as SiteCatalogue;
  const plan = extractionPlan(catalogue, EARSHOT_SOUNDS);

  for (const sprite of new Set(plan.map(step => step.sprite))) {
    await download(sprite, join(cache, basename(sprite)));
  }

  let total = 0;
  for (const step of plan) {
    const destination = join(target, step.file);
    await run('ffmpeg', ffmpegArguments(step, join(cache, basename(step.sprite)), destination));
    const { size } = await stat(destination);
    total += size;
    process.stdout.write(
      `${step.id.padEnd(28)} ${step.file.padEnd(32)} ${(size / 1024).toFixed(1)} KB\n`
    );
  }
  process.stdout.write(
    `earshot ${catalogue.earshot} (${catalogue.bank}): ${plan.length} clips, ${(total / 1024).toFixed(1)} KB\n`
  );
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
