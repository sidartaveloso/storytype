import { describe, expect, it } from 'vitest';
import {
  designReferences,
  isPublicDomain,
  parseAliases,
  parseCredits,
  recordingCredit,
  recordingsOf,
} from './credits';

const DESIGNS = `# Credits of the learned sounds

Each design plays its recordings as its variations (\`kick/punch\` plays the recordings of \`kick/soft\` at a harder velocity).

- \`page/turn\` (1): "Page turned" by A. Recordist, https://freesound.org/people/a/sounds/1, CC0 1.0 (public domain dedication)
- \`kick/soft\` (1): "kick_1.flac" by Karoryfer Samples (Big Rusty Drums, github.com/sfz/big-rusty-drums), https://github.com/sfz/big-rusty-drums, CC0 1.0 (public domain dedication)
- \`kick/soft\` (2): "kick_2.flac" by Karoryfer Samples (Big Rusty Drums, github.com/sfz/big-rusty-drums), https://github.com/sfz/big-rusty-drums, CC0 1.0 (public domain dedication)
`;
const TEXTURES = `- \`street\` (city/street, city/distant): "Street" by B. Recordist, https://bigsoundbank.com/street-s1.html, CC0 1.0 (public domain); the seconds 2.0 to 9.0`;
const NOTES = `- \`marimba\` MIDI 48 med take 1: "Marimba_C2.wav" by Versilian Studios (VCSL, github.com/sgossner/VCSL), https://raw.githubusercontent.com/sgossner/VCSL/master/Marimba_C2.wav, CC0 1.0 (public domain dedication)`;

const RECORDINGS = [
  ...parseCredits(DESIGNS, 'designs'),
  ...parseCredits(TEXTURES, 'textures'),
  ...parseCredits(NOTES, 'notes'),
];

describe('the credits of the recordings', () => {
  it('reads who recorded what, for which sounds', () => {
    expect(RECORDINGS[0]).toEqual({
      credit: {
        author: 'A. Recordist',
        work: 'Page turned',
        license: 'CC0 1.0',
        url: 'https://freesound.org/people/a/sounds/1',
        text: '"Page turned" by A. Recordist (CC0 1.0)',
      },
      designs: ['page/turn'],
      license: 'CC0 1.0 (public domain dedication)',
    });
    expect(RECORDINGS[3]?.designs).toEqual(['city/street', 'city/distant']);
    expect(RECORDINGS[4]?.instrument).toBe('marimba');
  });

  it('credits a collection once, when the files belong to it', () => {
    expect(RECORDINGS[1]?.credit).toEqual(RECORDINGS[2]?.credit);
    expect(RECORDINGS[1]?.credit).toMatchObject({
      author: 'Karoryfer Samples',
      work: 'Big Rusty Drums',
      url: 'https://github.com/sfz/big-rusty-drums',
    });
    expect(RECORDINGS[4]?.credit).toMatchObject({
      author: 'Versilian Studios',
      work: 'VCSL',
      url: 'https://github.com/sgossner/VCSL',
    });
    expect(recordingCredit('T', 'C (Set, github.com/x/y)', 'https://example.com/t').url).toBe(
      'https://example.com/t'
    );
  });

  it('refuses a line written another way: the format changed', () => {
    expect(() => parseCredits('- `page/turn`: no quotes here', 'designs')).toThrow(
      /writes differently/
    );
  });

  it('knows the public domain: CC0, or an explicit dedication', () => {
    expect(isPublicDomain('CC0 1.0 (public domain dedication)')).toBe(true);
    expect(isPublicDomain('Public domain (explicit dedication)')).toBe(true);
    expect(isPublicDomain('CC BY 4.0')).toBe(false);
  });

  it('reads which design plays the recordings of another', () => {
    expect([...parseAliases(DESIGNS)]).toEqual([['kick/punch', 'kick/soft']]);
  });
});

const MODULES = {
  'motion.py': `
DOOR = ('door-shut-1.npz',)


def _named(c, r, sid, files):
    return sid


@design('thump/door', kind='thud',
        says=('a door', 'a thud'))
def thump_door(c, r):
    """a door"""
    return _named(c, r, 'page/turn', DOOR)


@design('tone/plain', kind='tone')
def tone_plain(c, r):
    return 0
`,
  'ui.py': `
TABLE = {
    'success/rise': dict(kind='chime', says=('three notes',),
                         fig=dict(steps=(4, 7), root='G4')),
    'success/kalimba': dict(kind='chime', fig=dict(steps=(0,), voice='kalimba')),
    'tap/harp': dict(kind='tick', fn=lambda: play('harp')),
}
`,
  'lexicon.py': `
ALIASES = {
    'tone/plain': 'page/turn',
}
`,
};

const IDS = new Set([
  'thump/door',
  'tone/plain',
  'success/rise',
  'success/kalimba',
  'tap/harp',
  'kick/punch',
  'note/marimba',
  'note/kalimba',
  'city/distant',
]);
const LEARNED = new Set(RECORDINGS.flatMap(r => r.designs));

describe('which recordings a sound is made of', () => {
  const references = designReferences(MODULES, IDS, LEARNED);
  const urls = (id: string) =>
    recordingsOf(id, RECORDINGS, references, parseAliases(DESIGNS)).map(r => r.credit.url);

  it('follows a design into the functions and constants it uses', () => {
    expect([...(references.get('thump/door')?.designs ?? [])]).toEqual(['page/turn']);
    expect(urls('thump/door')).toEqual(['https://freesound.org/people/a/sounds/1']);
  });

  it('a sound made in code names no recording', () => {
    expect(urls('tone/plain')).toEqual([]);
  });

  it('skips the modules that only point at designs (the words of requests)', () => {
    expect(references.get('tone/plain')?.designs.size ?? 0).toBe(0);
  });

  it('a figure plays the marimba unless it names another voice; a recorded voice is credited', () => {
    expect(urls('success/rise')).toEqual(['https://github.com/sgossner/VCSL']);
    expect(urls('success/kalimba')).toEqual([]);
    expect(references.get('tap/harp')?.voices.has('harp')).toBe(true);
  });

  it('a single note is its voice; a design that plays another one credits those recordings', () => {
    expect(urls('note/marimba')).toEqual(['https://github.com/sgossner/VCSL']);
    expect(urls('note/kalimba')).toEqual([]);
    expect(urls('kick/punch')).toEqual([
      'https://github.com/sfz/big-rusty-drums',
      'https://github.com/sfz/big-rusty-drums',
    ]);
  });

  it('a texture credits every sound it is listed for', () => {
    expect(urls('city/distant')).toEqual(['https://bigsoundbank.com/street-s1.html']);
  });
});
