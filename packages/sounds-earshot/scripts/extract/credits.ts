import type { SoundCredit } from '@storytype/sounds';
import type { CreditsKind, DesignReferences, Recording } from './extract.types';

/*
 * Who made the recordings earshot learned its sounds from. earshot credits
 * every recording in four files (the learned sounds, the ambience textures,
 * the drums, the instrument notes); a sound built from others names them in
 * earshot's code. Pure: the script downloads the files.
 */

/** The credits files of an earshot version, in its repository, and how each names what a recording is for. */
export const CREDITS_FILES: readonly { readonly path: string; readonly kind: CreditsKind }[] = [
  { path: 'earshot/data/resyn/CREDITS.md', kind: 'designs' },
  { path: 'earshot/data/drums/CREDITS.md', kind: 'designs' },
  { path: 'earshot/data/textures/CREDITS.md', kind: 'textures' },
  { path: 'earshot/data/notes/CREDITS.md', kind: 'notes' },
];

/** Where earshot's code for its sounds is, in its repository. */
export const DESIGNS_FOLDER = 'earshot/sounds';

/**
 * The modules of that folder that do not make sounds: the catalogue, the
 * words of requests (their synonyms point at other designs), the ready-made
 * sets and the themes.
 */
export const NOT_DESIGNS: ReadonlySet<string> = new Set([
  '__init__.py',
  'atlas.py',
  'lexicon.py',
  'registry.py',
  'sets.py',
  'theme.py',
]);

/** The instrument voices that are recordings, and the notes they play. */
export const RECORDED_VOICES: Readonly<Record<string, string>> = {
  marimba: 'marimba',
  harp: 'harp',
  pizzicato: 'pizzicato',
  felt_piano: 'upright_piano',
};

/** A figure of notes plays this voice when it names none. */
const DEFAULT_FIGURE_VOICE = 'marimba';

const TAIL = String.raw`"(.*)" by (.+?), (https?:\/\/[^\s,]+), (.+)$`;
const LINES: Readonly<Record<CreditsKind, RegExp>> = {
  designs: new RegExp(String.raw`^- \x60([^\x60]+)\x60 \(\d+\): ${TAIL}`),
  textures: new RegExp(String.raw`^- \x60[^\x60]+\x60 \(([^)]+)\): ${TAIL}`),
  notes: new RegExp(String.raw`^- \x60([^\x60]+)\x60 [^:]+: ${TAIL}`),
};

/** CC0, or an explicit dedication to the public domain. */
export const isPublicDomain = (license: string): boolean =>
  /^CC0\b/.test(license) || /public domain/i.test(license);

/**
 * The credit of one recording. When the author names a collection that the
 * link belongs to ("Karoryfer Samples (Big Rusty Drums, github.com/…)"), the
 * credit is the collection's: one credit for its many files.
 */
export function recordingCredit(title: string, author: string, url: string): SoundCredit {
  const collection = author.match(/^(.*) \(([^,]+), ((?:github\.com|[\w.-]+\.\w+)\/[^)]*)\)$/);
  if (collection) {
    const [, who = author, work = title, home = ''] = collection;
    const repository = home.match(/^github\.com\/([^/]+\/[^/]+)/)?.[1];
    const inside =
      repository !== undefined &&
      (url.startsWith(`https://github.com/${repository}`) ||
        url.startsWith(`https://raw.githubusercontent.com/${repository}/`));
    if (inside) {
      const link = `https://github.com/${repository}`;
      return {
        author: who,
        work,
        license: 'CC0 1.0',
        url: link,
        text: `${work} by ${who} (CC0 1.0)`,
      };
    }
  }
  return {
    author,
    work: title,
    license: 'CC0 1.0',
    url,
    text: `"${title}" by ${author} (CC0 1.0)`,
  };
}

/** Reads one of earshot's credits files. A line it cannot read is an error: the format changed. */
export function parseCredits(markdown: string, kind: CreditsKind): Recording[] {
  return markdown
    .split('\n')
    .filter(line => line.startsWith('- '))
    .map(line => {
      const match = line.match(LINES[kind]);
      if (!match) throw new Error(`a ${kind} credit earshot writes differently: ${line}`);
      const [, what = '', title = '', author = '', url = '', license = ''] = match;
      const credit = recordingCredit(title, author, url);
      return kind === 'notes'
        ? { credit, designs: [], instrument: what, license }
        : { credit, designs: what.split(', '), license };
    });
}

interface Block {
  readonly start: number;
  readonly end: number;
}

const indent = (line: string): number => line.length - line.trimStart().length;
const blank = (line: string): boolean => line.trim() === '' || line.trimStart().startsWith('#');

/** From a top-level line, the lines until the next top-level one. */
function topLevelBlock(lines: readonly string[], start: number, from = start + 1): Block {
  let end = from;
  while (end < lines.length && (blank(lines[end] ?? '') || indent(lines[end] ?? '') > 0)) end++;
  return { start, end };
}

const text = (lines: readonly string[], block: Block): string =>
  lines.slice(block.start, block.end).join('\n');

/**
 * What each sound's design names, in earshot's code: the learned designs it
 * is made of and the instrument voices it plays. A design is found where it
 * is declared (`@design('id', …)` and its function) and where a table lists
 * it (`'id': …`), with the functions and constants of the same module it
 * uses. It may name more than it plays; never less.
 */
export function designReferences(
  modules: Readonly<Record<string, string>>,
  ids: ReadonlySet<string>,
  learned: ReadonlySet<string>
): Map<string, DesignReferences> {
  const found = new Map<string, { designs: Set<string>; voices: Set<string> }>();
  for (const [name, source] of Object.entries(modules)) {
    if (NOT_DESIGNS.has(name)) continue;
    const lines = source.split('\n');
    const helpers = new Map<string, string>();
    const blocks = new Map<string, string[]>();
    const add = (id: string, body: string): void => {
      if (!ids.has(id)) return;
      blocks.set(id, [...(blocks.get(id) ?? []), body]);
    };
    lines.forEach((line, i) => {
      const def = line.match(/^def (\w+)\(/);
      if (def?.[1]) helpers.set(def[1], text(lines, topLevelBlock(lines, i)));
      const constant = line.match(/^([A-Z][A-Z0-9_]*)\s*[:=]/);
      if (constant?.[1]) helpers.set(constant[1], text(lines, topLevelBlock(lines, i)));
      const decorated = line.match(/^@_?design\(\s*['"]([^'"]+)['"]/);
      if (decorated?.[1]) {
        const def = lines.findIndex((l, j) => j > i && /^def /.test(l));
        if (def > 0) add(decorated[1], text(lines, topLevelBlock(lines, i, def + 1)));
      }
      const entry = line.match(/^(\s+)'([a-z0-9_.]+\/[a-z0-9_.]+)'\s*:/);
      if (entry?.[2]) {
        const own = entry[1]?.length ?? 0;
        let end = i + 1;
        while (end < lines.length) {
          const next = lines[end] ?? '';
          if (
            !blank(next) &&
            (indent(next) < own || (indent(next) === own && /^\s*['}\])]/.test(next)))
          )
            break;
          end++;
        }
        add(entry[2], text(lines, { start: i, end }));
      }
    });
    for (const [id, bodies] of blocks) {
      // The functions and constants it uses, and theirs, once each.
      const seen = new Set<string>();
      let body = bodies.join('\n');
      for (let round = 0; round < 6; round++) {
        const more = [...body.matchAll(/\b([A-Za-z_]\w*)\b/g)]
          .map(m => m[1] ?? '')
          .filter(name => helpers.has(name) && !seen.has(name));
        if (more.length === 0) break;
        for (const name of more) {
          seen.add(name);
          body += `\n${helpers.get(name)}`;
        }
      }
      const into = found.get(id) ?? { designs: new Set<string>(), voices: new Set<string>() };
      for (const m of body.matchAll(/'([a-z0-9_.]+\/[a-z0-9_.]+)'/g)) {
        if (m[1] && learned.has(m[1])) into.designs.add(m[1]);
      }
      for (const m of body.matchAll(/'([a-z_]+)'/g)) {
        if (m[1] && m[1] in RECORDED_VOICES) into.voices.add(m[1]);
      }
      if (/\bfig\s*=\s*dict\(/.test(bodies.join('\n')) && !/\bvoice\s*=/.test(bodies.join('\n'))) {
        into.voices.add(DEFAULT_FIGURE_VOICE);
      }
      found.set(id, into);
    }
  }
  return found;
}

/**
 * The designs that play another's recordings, as the credits files say it in
 * words: "`kick/punch` plays the recordings of `kick/soft`".
 */
export function parseAliases(markdown: string): Map<string, string> {
  return new Map(
    [...markdown.matchAll(/\x60([^\x60]+)\x60 plays the recordings of \x60([^\x60]+)\x60/g)].map(
      m => [m[1] ?? '', m[2] ?? '']
    )
  );
}

/**
 * The recordings a sound is made of: its own (when earshot learned it), those
 * of the designs it plays the recordings of, those of the learned designs its
 * code names, and the notes of the recorded voices it plays (a single note,
 * `note/marimba`, is its voice).
 */
export function recordingsOf(
  id: string,
  recordings: readonly Recording[],
  references: ReadonlyMap<string, DesignReferences>,
  aliases: ReadonlyMap<string, string> = new Map()
): Recording[] {
  const named = references.get(id);
  const designs = new Set([id, ...(named?.designs ?? [])]);
  for (const design of [...designs]) {
    const played = aliases.get(design);
    if (played !== undefined) designs.add(played);
  }
  const voices = new Set(named?.voices ?? []);
  const note = id.match(/^note\/(\w+)$/)?.[1];
  if (note !== undefined && note in RECORDED_VOICES) voices.add(note);
  const instruments = new Set([...voices].map(voice => RECORDED_VOICES[voice]));
  return recordings.filter(
    recording =>
      recording.designs.some(design => designs.has(design)) ||
      (recording.instrument !== undefined && instruments.has(recording.instrument))
  );
}
