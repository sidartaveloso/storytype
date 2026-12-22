import {
  SAMPLE_PORTRAITS_PATH,
  useCaseViewBranchedMock,
} from '../use-case-view/use-case-view.mock';
import type {
  CastMapData,
  CastMember,
  DocumentRecord,
  StorySegment,
  StoryTask,
  UseCaseStory,
  UseCaseTechnology,
  UseCaseViewData,
} from '../use-case-view/use-case-view.types';

/** The technologies the stories of the sample cite. */
export const SAMPLE_TECHNOLOGIES: readonly UseCaseTechnology[] = [
  { id: 'sqlite', label: 'SQLite', description: 'Where the orders and the tabs are kept.' },
  { id: 'mcp', label: 'MCP', description: 'How an agent orders for a regular.' },
  { id: 'smtp', label: 'SMTP', description: 'How the receipt reaches the customer.' },
];

const TECHNOLOGIES_BY_STORY: Readonly<Record<string, readonly string[]>> = {
  'HU-AD-01': ['sqlite', 'mcp'],
  'HU-AD-02': ['sqlite', 'mcp'],
  'HU-AD-04': ['sqlite', 'smtp'],
  'HU-AD-05': ['smtp'],
};

const TASK_TITLES: Readonly<Record<string, string>> = {
  'task-011': 'The order from the counter to the kitchen',
  'task-014': 'Cancelling an order already served',
  'task-015': 'Paying the tab at the end of the month',
};

/** Every task of the tracker of the sample: two of them cite no story yet. */
export const SAMPLE_TASKS: readonly StoryTask[] = [
  { id: 'task-011', status: 'done', open: false, title: TASK_TITLES['task-011'] },
  { id: 'task-014', status: 'in-progress', open: true, title: TASK_TITLES['task-014'] },
  { id: 'task-015', status: 'pending', open: true, title: TASK_TITLES['task-015'] },
  { id: 'task-016', status: 'pending', open: true, title: 'The panel of the counter' },
  { id: 'task-017', status: 'pending', open: true, title: 'The diner on a second machine' },
];

const TEXTS: Readonly<Record<string, readonly StorySegment[]>> = {
  'HU-AD-01': [
    { text: 'As a ' },
    { text: 'regular', mark: 'actor', ref: 'Regular' },
    { text: ', I order the lunch through the ' },
    { text: 'CLI', mark: 'surface', ref: 'cli' },
    { text: ' or the ' },
    { text: 'MCP', mark: 'technology', ref: 'mcp' },
    { text: ', and the ' },
    { text: 'Agora Diner', mark: 'system' },
    { text: ' sends it to the kitchen.' },
  ],
  'HU-AD-04': [
    { text: 'As a ' },
    { text: 'customer', mark: 'actor', ref: 'Customer' },
    { text: ', I put the lunch on the ' },
    { text: 'tab', mark: 'term', ref: 'tab' },
    { text: ' and pay it later.' },
  ],
};

const PLAIN_WORDS: Readonly<Record<string, string>> = {
  'HU-AD-01': 'Someone who always eats here asks for lunch, and the kitchen gets the order.',
  'HU-AD-04': 'The customer eats now and pays at the end of the month.',
};

const extended = (story: UseCaseStory): UseCaseStory => ({
  ...story,
  tasks: story.tasks.map(task => ({ ...task, title: TASK_TITLES[task.id] })),
  ...(TECHNOLOGIES_BY_STORY[story.id] ? { technologies: TECHNOLOGIES_BY_STORY[story.id] } : {}),
  ...(TEXTS[story.id] ? { text: TEXTS[story.id] } : {}),
  ...(PLAIN_WORDS[story.id] ? { plainWords: PLAIN_WORDS[story.id] } : {}),
});

const ACTORS_BY_MEMBER: Readonly<Record<string, string>> = {
  socrates: 'Regular',
  plato: 'Cook',
  diogenes: 'Customer',
};

const withImages = (member: CastMember): CastMember => ({
  ...member,
  ...(ACTORS_BY_MEMBER[member.id] ? { actor: ACTORS_BY_MEMBER[member.id] } : {}),
  ...(member.portrait
    ? {
        images: [
          { ...member.portrait, kind: 'portrait', alt: `Engraving of ${member.name}` },
          { ...member.portrait, kind: 'avatar', alt: `The face of ${member.name}` },
        ],
      }
    : {}),
});

/** Who talks to whom at the diner: the regular orders, the diner tells the cook. */
export const SAMPLE_CAST_MAP: CastMapData = {
  system: { name: 'Agora Diner', role: 'takes the order and keeps the tab' },
  lines: [
    {
      nodes: [
        { kind: 'member', member: 'socrates' },
        { kind: 'system' },
        { kind: 'member', member: 'plato' },
      ],
      links: ['orders the lunch', 'sends the order to'],
      note: 'On the way back, Plato serves the dish and the diner tells Socrates it is ready.',
    },
    {
      nodes: [{ kind: 'member', member: 'diogenes' }, { kind: 'system' }],
      links: ['puts the lunch on the tab'],
    },
  ],
};

/** The registration of the first version of the sample document. */
export const SAMPLE_DOCUMENT_RECORD: DocumentRecord = {
  identifier: 'AGD-SPE-20261222-00001',
  validationKey: 'AGORA-0000-0000-0001',
  version: '1',
  registeredAt: '2026-12-22',
  responsible: 'Plato',
  status: 'valid',
  integrity: {
    algorithm: 'SHA-256',
    hash: '9f2c41d07ab35e88c1d4f6027b9ae3155d08c7e2a64f1b93e07d5c2a8840b6f1',
  },
  validationUrl: 'https://example.com/validate/AGORA-0000-0000-0001',
};

/** The sample view with everything the reader shows. */
export const useCaseReaderMock: UseCaseViewData = {
  ...useCaseViewBranchedMock,
  stories: useCaseViewBranchedMock.stories.map(extended),
  technologies: SAMPLE_TECHNOLOGIES,
  tasks: SAMPLE_TASKS,
  ...(useCaseViewBranchedMock.cast
    ? {
        cast: {
          ...useCaseViewBranchedMock.cast,
          members: useCaseViewBranchedMock.cast.members.map(withImages),
          map: SAMPLE_CAST_MAP,
        },
      }
    : {}),
  document: {
    system: 'Agora Diner',
    systemMeaning: 'The system where the regulars of the agora order lunch and pay later.',
    record: SAMPLE_DOCUMENT_RECORD,
  },
};

/** The same view with the document still a draft: no registration. */
export const useCaseReaderDraftMock: UseCaseViewData = {
  ...useCaseReaderMock,
  document: {
    system: 'Agora Diner',
    systemMeaning: 'The system where the regulars of the agora order lunch and pay later.',
  },
};

/** The sample view as it was before the reader: no technology, no map, no document. */
export const useCaseReaderBareMock: UseCaseViewData = useCaseViewBranchedMock;

export { SAMPLE_PORTRAITS_PATH };
