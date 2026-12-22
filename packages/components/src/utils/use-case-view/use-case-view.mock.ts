import type {
  CastMember,
  StoryEvidence,
  StorySurface,
  UseCaseBranchStage,
  UseCaseStation,
  UseCaseStory,
  UseCaseViewData,
} from './use-case-view.types';

/**
 * A sample view: the Agora Diner, a made-up system where the regulars of the
 * agora order lunch and pay later. The cast is of philosophers, with portraits
 * from old engravings (public domain) and the credit of each one.
 */

/** Where the sample portraits are served from in the Storybook. */
export const SAMPLE_PORTRAITS_PATH = 'use-case-view/portraits';

export const SAMPLE_STATIONS: readonly UseCaseStation[] = [
  {
    id: 'specified',
    label: 'Specified',
    description: 'The story is written down: who acts, what changes, what becomes impossible.',
  },
  {
    id: 'contract',
    label: 'In the code contract',
    description: 'The actor and the method exist as an interface, with a negative proof.',
  },
  {
    id: 'memory',
    label: 'Proven in memory',
    description:
      'The contract suite passes with the data in memory, in a case named after the story.',
  },
  {
    id: 'server',
    label: 'On the server',
    description: 'The same suite passes against the real database.',
  },
  {
    id: 'in-use',
    label: 'In use',
    description: 'People use it through at least one surface.',
  },
  {
    id: 'manual',
    label: 'In the manual',
    description: 'The manual explains it, with the cast of the system.',
  },
  {
    id: 'announced',
    label: 'Announced',
    description: 'Each channel of announcement has its approved piece.',
  },
];

/** The engravings of Thomas Stanley's book have no signature. */
const STANLEY = {
  author: 'an unknown engraver',
  in: 'in The History of Philosophy of Thomas Stanley (1655)',
};

const credit = (file: string, title: string, author: string, commons: string) => ({
  src: `${SAMPLE_PORTRAITS_PATH}/${file}.jpg`,
  author,
  title,
  license: 'Public domain',
  source: `https://commons.wikimedia.org/wiki/File:${commons}`,
});

type Draft = Omit<UseCaseStory, 'surfaces' | 'badges' | 'tasks' | 'reason' | 'nextStep'> &
  Partial<Pick<UseCaseStory, 'surfaces' | 'badges' | 'tasks' | 'reason' | 'nextStep'>>;

const story = (draft: Draft): UseCaseStory => {
  const here = SAMPLE_STATIONS[draft.station]?.label ?? '';
  const next = SAMPLE_STATIONS[draft.station + 1]?.label;
  return {
    surfaces: [{ label: 'CLI', status: 'ready' }],
    badges: [],
    tasks: [],
    reason: draft.station >= 4 ? 'Ready through the CLI.' : 'Waiting for the step before.',
    nextStep: next ? `Take it from “${here}” to “${next}”.` : 'At the end of the line.',
    ...draft,
  };
};

const socrates = { id: 'socrates', name: 'Socrates', origin: 'cast and code' };
const plato = { id: 'plato', name: 'Plato', origin: 'cast and code' };
const diogenes = { id: 'diogenes', name: 'Diogenes', origin: 'cast' };
const machiavelli = { id: 'machiavelli', name: 'Machiavelli', origin: 'code' };
const aristotle = { id: 'aristotle', name: 'Aristotle', origin: 'cast' };

export const SAMPLE_STORIES: readonly UseCaseStory[] = [
  story({
    id: 'HU-AD-01',
    title: 'Order the lunch',
    actor: 'Regular',
    scenario: 'lunch',
    useCase: 'orders',
    station: 4,
    priority: 1,
    surfaces: [
      { label: 'CLI', status: 'ready' },
      { label: 'MCP', status: 'ready' },
    ],
    tasks: [{ id: 'task-011', status: 'done', open: false }],
    characters: [socrates, plato],
  }),
  story({
    id: 'HU-AD-02',
    title: 'Change the order before it is served',
    actor: 'Regular',
    scenario: 'lunch',
    useCase: 'orders',
    station: 4,
    ahead: true,
    priority: 1,
    characters: [socrates],
  }),
  story({
    id: 'HU-AD-03',
    title: 'Cancel a served order',
    actor: 'Cook',
    scenario: 'lunch',
    useCase: 'orders',
    station: 2,
    priority: 1,
    tasks: [{ id: 'task-014', status: 'in-progress', open: true }],
    characters: [plato, machiavelli],
  }),
  story({
    id: 'HU-AD-04',
    title: 'Put the lunch on the tab',
    actor: 'Customer',
    scenario: 'lunch',
    useCase: 'tab',
    station: 3,
    priority: 1,
    badges: ['simulated'],
    reason: 'The bank is simulated: the real one is not wired yet.',
    surfaces: [
      { label: 'CLI', status: 'ready' },
      { label: 'Panel', status: 'partial' },
    ],
    characters: [diogenes],
  }),
  story({
    id: 'HU-AD-05',
    title: 'Pay the tab on Tuesday',
    actor: 'Customer',
    scenario: 'lunch',
    useCase: 'tab',
    station: 3,
    priority: 1,
    badges: ['simulated'],
    tasks: [{ id: 'task-015', status: 'pending', open: true }],
    characters: [diogenes, socrates],
  }),
  story({
    id: 'HU-AD-06',
    title: 'See who owes the most',
    actor: 'Cook',
    scenario: 'lunch',
    useCase: 'tab',
    station: 1,
    priority: 1,
    surfaces: [],
    characters: [plato],
  }),
  story({
    id: 'HU-AD-07',
    title: 'Close the day',
    actor: 'Cook',
    scenario: 'lunch',
    useCase: 'day',
    station: 5,
    priority: 2,
    characters: [plato],
  }),
  story({
    id: 'HU-AD-08',
    title: 'Announce the dish of the day',
    actor: 'Cook',
    scenario: 'lunch',
    useCase: 'day',
    station: 6,
    priority: 2,
    characters: [plato, aristotle],
  }),
  story({
    id: 'HU-AD-09',
    title: 'Count the jars of olives',
    actor: 'Cook',
    scenario: 'pantry',
    useCase: 'stock',
    station: 0,
    priority: null,
    surfaces: [],
    characters: [socrates],
  }),
  story({
    id: 'HU-AD-10',
    title: 'Order olives when they run low',
    actor: 'System',
    scenario: 'pantry',
    useCase: 'stock',
    station: 0,
    priority: null,
    surfaces: [],
    badges: ['simulated'],
  }),
  story({
    id: 'HU-AD-11',
    title: 'Ban a customer who fights',
    actor: 'Cook',
    scenario: 'pantry',
    useCase: 'house-rules',
    station: 0,
    offLine: true,
    priority: null,
    surfaces: [],
    reason: 'Left out of the line on purpose.',
    nextStep: 'None: out of the line.',
    characters: [machiavelli],
  }),
];

/** A capture drawn for the sample: the station, the story and the caption. */
export const sampleCapture = (args: {
  readonly story: string;
  readonly title: string;
  readonly station: string;
  readonly lines: readonly string[];
}): string => {
  const escapeXml = (text: string) =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const lines = args.lines
    .map(
      (line, index) =>
        `<text x="32" y="${150 + index * 34}" font-size="22" fill="#c9d1d9" font-family="ui-monospace,monospace">${escapeXml(line)}</text>`
    )
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#0d1117"/><text x="32" y="56" font-size="28" font-weight="700" fill="#4cc28a" font-family="system-ui,sans-serif">${escapeXml(args.station)}</text><text x="32" y="96" font-size="20" fill="#8b949e" font-family="system-ui,sans-serif">${escapeXml(`${args.story} · ${args.title}`)}</text>${lines}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const CAPTURE_LINES: readonly (readonly string[])[] = [
  ['Who acts: the regular', 'What changes: the order enters', 'the kitchen queue.'],
  ['orders.actor.types.ts:12', '  order(lunch: Lunch): Promise<Order>;'],
  ['$ pnpm test', '✓ HU-AD-01 orders a lunch (12 ms)'],
  ['$ pnpm test   # on the server', '✓ HU-AD-01 orders a lunch (310 ms)'],
  ['$ diner order --dish olives', 'order 42 in the queue'],
  ['manual/orders.md', 'How to order the lunch'],
  ['Announced on the agora board'],
];

const evidenceOf = (target: UseCaseStory): StoryEvidence[] =>
  SAMPLE_STATIONS.slice(0, target.station + 1).map((station, index) => ({
    station: index + 1,
    label: station.label,
    src: sampleCapture({
      story: target.id,
      title: target.title,
      station: station.label,
      lines: CAPTURE_LINES[index] ?? [],
    }),
    caption: `${station.label}: what ${target.id} guarantees, seen from here.`,
    source: `samples/${target.id}/${index + 1}`,
    // The text of a sample capture is at the top left of the picture.
    focalPoint: { x: 0.3, y: 0.3, radius: 0.3 },
  }));

export const SAMPLE_CAST: readonly CastMember[] = [
  {
    id: 'socrates',
    name: 'Socrates',
    role: 'Regular who orders the lunch and pays at once.',
    why: 'Asks what is in every dish, and always ends up with the olives.',
    portrait: credit(
      'socrates',
      `Socrates, ${STANLEY.in}`,
      STANLEY.author,
      'Socrates_in_Thomas_Stanley_History_of_Philosophy.jpg'
    ),
    stories: [
      { story: 'HU-AD-01', origins: ['cast', 'code'] },
      { story: 'HU-AD-02', origins: ['cast', 'code'] },
      { story: 'HU-AD-05', origins: ['cast'] },
      { story: 'HU-AD-09', origins: ['cast'] },
    ],
    tests: 4,
  },
  {
    id: 'plato',
    name: 'Plato',
    role: 'Runs the counter and closes the day.',
    why: 'Keeps the diner in order.',
    portrait: credit(
      'plato',
      `Plato, ${STANLEY.in}`,
      STANLEY.author,
      'Plato_in_Thomas_Stanley_History_of_Philosophy.jpg'
    ),
    stories: [
      { story: 'HU-AD-01', origins: ['cast', 'code'] },
      { story: 'HU-AD-03', origins: ['code'] },
      { story: 'HU-AD-06', origins: ['cast'] },
      { story: 'HU-AD-07', origins: ['cast'] },
      { story: 'HU-AD-08', origins: ['cast'] },
    ],
    tests: 3,
  },
  {
    id: 'diogenes',
    name: 'Diogenes',
    role: 'Customer who puts everything on the tab.',
    why: 'Owns a lantern and nothing else: pays later.',
    portrait: credit(
      'diogenes',
      `Diogenes, ${STANLEY.in}`,
      STANLEY.author,
      'Diogenes_in_Thomas_Stanley_History_of_Philosophy.jpg'
    ),
    stories: [
      { story: 'HU-AD-04', origins: ['cast'] },
      { story: 'HU-AD-05', origins: ['cast'] },
    ],
    tests: 1,
  },
  {
    id: 'machiavelli',
    name: 'Machiavelli',
    role: 'The customer who tries to get around the rules.',
    why: 'The negative case: what the diner must refuse.',
    portrait: credit(
      'machiavelli',
      'Machiavelli, after Santi di Tito (before 1782)',
      'Ferdinando Gregori',
      'Opere_di_Machiavelli_01.jpg'
    ),
    stories: [
      { story: 'HU-AD-03', origins: ['code'] },
      { story: 'HU-AD-11', origins: ['code'] },
    ],
    tests: 2,
  },
  {
    id: 'aristotle',
    name: 'Aristotle',
    role: 'Reads the board before it is announced.',
    why: 'What is announced has to be clear to everyone.',
    portrait: credit(
      'aristotle',
      `Aristotle, ${STANLEY.in}`,
      STANLEY.author,
      'Aristotle_in_Thomas_Stanley_History_of_Philosophy.jpg'
    ),
    stories: [{ story: 'HU-AD-08', origins: ['cast'] }],
    tests: 0,
  },
  {
    id: 'thales',
    name: 'Thales',
    role: 'Knows the answer before anyone asks.',
    why: 'Foretold an eclipse: stands for the suggestions of the system.',
    stories: [],
    tests: 0,
  },
];

const withEvidence = ['HU-AD-01', 'HU-AD-02', 'HU-AD-04', 'HU-AD-07', 'HU-AD-08'];

/** The whole sample view. */
export const useCaseViewMock: UseCaseViewData = {
  title: 'Use cases of the Agora Diner',
  lead: 'A production line: each story walks seven stations, from the text to the announcement. The numbered chip is the story, stopped where it is today.',
  generatedAt: '2026-12-08',
  stations: SAMPLE_STATIONS,
  badges: [
    {
      id: 'simulated',
      label: 'Simulated outside service',
      description: 'The story passes with an outside service simulated, not the real one.',
    },
  ],
  scenarios: [
    {
      id: 'lunch',
      title: 'Lunch at the counter',
      summary: 'Order, put on the tab, pay and close the day.',
      origin: 'The first week of the diner.',
    },
    {
      id: 'pantry',
      title: 'The pantry',
      summary: 'Keep the olives coming.',
      origin: 'A complaint from Socrates.',
    },
  ],
  useCases: [
    { id: 'orders', scenario: 'lunch', title: 'The orders' },
    { id: 'tab', scenario: 'lunch', title: 'The tab' },
    { id: 'day', scenario: 'lunch', title: 'The day at the counter' },
    { id: 'stock', scenario: 'pantry', title: 'The stock' },
    { id: 'house-rules', scenario: 'pantry', title: 'The house rules' },
  ],
  stories: SAMPLE_STORIES,
  priorities: [
    {
      order: 1,
      scenario: 'lunch',
      useCases: ['orders', 'tab'],
      reason: 'It is what the first week needs.',
    },
    {
      order: 2,
      scenario: 'lunch',
      useCases: ['day'],
      reason: 'It already works; only the manual is missing.',
    },
  ],
  provenance: [
    'The stations are a ladder: a story only moves on when the station before is done.',
    'The stations from the contract to the server are read from the code and the test results.',
  ],
  glossary: [
    { term: 'Tab', meaning: 'What a customer owes, paid later.' },
    { term: 'Counter', meaning: 'Where the lunch is ordered and served.' },
  ],
  noPriority: 'Not in the priority order yet.',
  cast: {
    members: SAMPLE_CAST,
    pending: [
      {
        kind: 'cast',
        label: 'Characters in no test',
        items: [{ label: 'Aristotle' }, { label: 'Thales' }],
      },
      {
        kind: 'cast',
        label: 'Stories with no character',
        items: [{ label: 'HU-AD-10', story: 'HU-AD-10' }],
      },
    ],
  },
  evidences: {
    generatedAt: '2026-12-08T12:00:00.000Z',
    commit: 'a1b2c3d',
    moment: 'what the story guarantees, seen at each station',
    stories: Object.fromEntries(
      SAMPLE_STORIES.filter(item => withEvidence.includes(item.id)).map(item => [
        item.id,
        evidenceOf(item),
      ])
    ),
  },
  pending: [
    {
      kind: 'identity',
      label: 'Identity under the prism of the regulars',
      prism: 'regulars',
      items: [{ label: 'Sounds' }, { label: 'Rhythm of the movement' }],
    },
  ],
};

/** A story of the sample, by its id. */
export const sampleStory = (id: string): UseCaseStory => {
  const found = SAMPLE_STORIES.find(item => item.id === id);
  if (!found) throw new Error(`No sample story ${id}`);
  return found;
};

/** The stages of the branch of each surface, from existing to end to end. */
export const SAMPLE_BRANCH_STAGES: readonly UseCaseBranchStage[] = [
  {
    id: 'exists',
    label: 'Exists',
    description: 'The surface consumes the contract and cites the story.',
  },
  {
    id: 'proven',
    label: 'Proven on the surface',
    description: 'A test runs the story on that surface alone.',
  },
  {
    id: 'end-to-end',
    label: 'End to end',
    description: 'A journey goes through the surface with the whole system.',
  },
];

const atStage = (label: string, stage: string | undefined, reason: string): StorySurface => ({
  id: label.toLowerCase(),
  label,
  status: stage === 'end-to-end' ? 'ready' : stage ? 'partial' : 'missing',
  ...(stage ? { stage } : {}),
  reason,
});

/** The surfaces of each story of the sample, with the stage of each branch. */
const BRANCHES: Readonly<Record<string, readonly StorySurface[]>> = {
  'HU-AD-01': [
    atStage('CLI', 'end-to-end', 'The ordering journey goes through the CLI.'),
    atStage('MCP', 'end-to-end', 'The ordering journey goes through the MCP.'),
  ],
  'HU-AD-02': [
    atStage('CLI', 'end-to-end', 'The journey changes the order through the CLI.'),
    atStage('MCP', 'proven', 'The MCP tool is tested alone; no journey yet.'),
  ],
  'HU-AD-03': [atStage('CLI', 'exists', 'The command cites the story; no test yet.')],
  'HU-AD-04': [
    atStage('CLI', 'end-to-end', 'The tab journey goes through the CLI.'),
    atStage('Panel', 'proven', 'The panel form is tested alone.'),
    atStage('E-mail', undefined, 'No e-mail cites the story yet.'),
  ],
  'HU-AD-05': [
    atStage('CLI', 'proven', 'The payment command is tested alone.'),
    atStage('E-mail', 'exists', 'The receipt template cites the story.'),
  ],
  'HU-AD-07': [atStage('CLI', 'end-to-end', 'The closing journey goes through the CLI.')],
  'HU-AD-08': [atStage('CLI', 'end-to-end', 'The announcing journey goes through the CLI.')],
};

/** The sample with the line opening into one branch per surface at "In use". */
export const useCaseViewBranchedMock: UseCaseViewData = {
  ...useCaseViewMock,
  branching: { station: 4, stages: SAMPLE_BRANCH_STAGES },
  stories: SAMPLE_STORIES.map(item => ({
    ...item,
    surfaces: BRANCHES[item.id] ?? item.surfaces,
  })),
};
