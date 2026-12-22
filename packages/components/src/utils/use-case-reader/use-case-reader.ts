import type { ReaderItem } from '../../components/molecules/reader-navigation/ReaderNavigation.types';
import { dayOf, scenariosOf, shortIdOf, surfaceKeyOf } from '../use-case-view/use-case-view';
import type {
  CastImageKind,
  CastMember,
  StorySegment,
  StoryTask,
  UseCaseScenario,
  UseCaseStory,
  UseCaseViewData,
} from '../use-case-view/use-case-view.types';
import type { FacetEntry, StoryFacet, UseCaseReaderLabels } from './use-case-reader.types';

export const USE_CASE_READER_LABELS: UseCaseReaderLabels = {
  formatSwitch: 'Format',
  formats: { line: 'Production line', document: 'Document' },
  facets: { actor: 'Who acts', member: 'Characters', technology: 'Technologies', task: 'Tasks' },
  showAll: 'Show all',
  storiesPicked: count => (count === 1 ? '1 story' : `${count} stories`),
  citesNoStory: 'cites no story yet',
  castMap: 'Cast map',
  castMapLead: 'Who talks to whom. Pick a character to light up their stories.',
  castMapStories: count => (count === 1 ? '1 story' : `${count} stories`),
  system: 'the system',
  marks: {
    actor: 'actor',
    surface: 'surface',
    system: 'system',
    technology: 'technology',
    term: 'term',
  },
  storyInFocus: 'Story in focus',
  plainWords: 'In plain words',
  whereItIs: 'Where it is',
  stationOf: (position, total, label) => `Station ${position} of ${total}: ${label}.`,
  reachesBy: 'How it reaches who uses it',
  notStarted: 'Not started',
  whatIsMissing: 'What is missing',
  tasks: 'Tasks',
  noTask: 'No task cites this story.',
  taskOpen: 'open',
  taskClosed: 'done',
  scene: 'Scene of the story',
  noScene: 'No scene drawn yet.',
  cast: 'Cast',
  definitions: 'Definitions',
  definitionsLead:
    'Who appears in the stories. Every marked name in the text points to one of these.',
  inTheCast: (name, role) => `In the cast, ${name}: ${role}.`,
  chapter: position => `Chapter ${position}`,
  storiesInChapters: (stories, chapters) => `${stories} stories in ${chapters} chapters`,
  documentKind: 'Specification by stories',
  draft: 'DRAFT',
  registered: 'REGISTERED DOCUMENT',
  statuses: { valid: 'VALID', superseded: 'SUPERSEDED', revoked: 'REVOKED' },
  identifier: 'Identifier',
  validationKey: 'Validation key',
  version: 'Version',
  registeredOn: 'Registered on',
  responsible: 'Responsible',
  status: 'Status',
  content: 'Content',
  integrity: algorithm => `Integrity (${algorithm})`,
  verifiable: 'Verifiable document',
  authenticity: 'Validation of authenticity',
  authenticityLead:
    'This version has a unique identification. Whoever receives the document checks that it is what was registered and that it still stands.',
  validationCode: 'Validation code',
  validationCodeHint: 'Point the camera to open the validation',
  steps: [
    { title: 'Read the code', text: 'Use the camera or type the key in the validation area.' },
    { title: 'Check the key', text: 'Compare the key shown with the one printed on this sheet.' },
    { title: 'See the status', text: 'Valid, superseded by a new version or revoked.' },
  ],
  sheetOf: (position, total) => `Sheet ${position} of ${total}`,
  sheetFormat: 'A4',
  sheets: count => (count === 1 ? '1 sheet' : `${count} sheets`),
  printMode: 'Print mode',
  printModes: { color: 'Colour', bw: 'Black and white' },
  print: 'Print',
};

export const USE_CASE_READER_LABELS_PT_BR: UseCaseReaderLabels = {
  formatSwitch: 'Formato',
  formats: { line: 'Linha de produção', document: 'Documento' },
  facets: { actor: 'Quem age', member: 'Personagens', technology: 'Tecnologias', task: 'Tasks' },
  showAll: 'Mostrar todas',
  storiesPicked: count => (count === 1 ? '1 história' : `${count} histórias`),
  citesNoStory: 'ainda não cita história',
  castMap: 'Mapa do elenco',
  castMapLead: 'Quem fala com quem. Escolha um personagem para acender as histórias dele.',
  castMapStories: count => (count === 1 ? '1 história' : `${count} histórias`),
  system: 'o sistema',
  marks: {
    actor: 'ator',
    surface: 'superfície',
    system: 'sistema',
    technology: 'tecnologia',
    term: 'termo',
  },
  storyInFocus: 'História em foco',
  plainWords: 'Em palavras simples',
  whereItIs: 'Onde está',
  stationOf: (position, total, label) => `Estação ${position} de ${total}: ${label}.`,
  reachesBy: 'Por onde chega a quem usa',
  notStarted: 'Não começou',
  whatIsMissing: 'O que falta',
  tasks: 'Tasks',
  noTask: 'Nenhuma task cita esta história.',
  taskOpen: 'aberta',
  taskClosed: 'concluída',
  scene: 'Cena da história',
  noScene: 'Cena ainda não desenhada.',
  cast: 'Elenco',
  definitions: 'Definições',
  definitionsLead:
    'Quem aparece nas histórias. Cada nome marcado no texto aponta para uma destas definições.',
  inTheCast: (name, role) => `No elenco, ${name}: ${role}.`,
  chapter: position => `Capítulo ${position}`,
  storiesInChapters: (stories, chapters) => `${stories} histórias em ${chapters} capítulos`,
  documentKind: 'Especificação por histórias',
  draft: 'RASCUNHO',
  registered: 'DOCUMENTO REGISTRADO',
  statuses: { valid: 'VÁLIDO', superseded: 'SUBSTITUÍDO', revoked: 'REVOGADO' },
  identifier: 'Identificador',
  validationKey: 'Chave de validação',
  version: 'Versão',
  registeredOn: 'Registrado em',
  responsible: 'Responsável',
  status: 'Situação',
  content: 'Conteúdo',
  integrity: algorithm => `Integridade (${algorithm})`,
  verifiable: 'Documento verificável',
  authenticity: 'Validação de autenticidade',
  authenticityLead:
    'Esta versão tem identificação única. Quem recebe o documento confere se ele é o que foi registrado e se continua valendo.',
  validationCode: 'Código de validação',
  validationCodeHint: 'Aponte a câmera para abrir a validação',
  steps: [
    { title: 'Leia o código', text: 'Use a câmera ou digite a chave na área de validação.' },
    { title: 'Confira a chave', text: 'Compare a chave mostrada com a impressa nesta folha.' },
    { title: 'Veja a situação', text: 'Válido, substituído por versão nova ou revogado.' },
  ],
  sheetOf: (position, total) => `Folha ${position} de ${total}`,
  sheetFormat: 'A4',
  sheets: count => (count === 1 ? '1 folha' : `${count} folhas`),
  printMode: 'Modo de impressão',
  printModes: { color: 'Colorido', bw: 'Preto e branco' },
  print: 'Imprimir',
};

/** The texts of the reader, with the ones given over the English defaults. */
export const useCaseReaderLabels = (
  labels?: Partial<UseCaseReaderLabels>
): UseCaseReaderLabels => ({
  ...USE_CASE_READER_LABELS,
  ...labels,
});

/** The image of a character for a use: the one of that kind, or the portrait for an avatar. */
export const castImageOf = (member: CastMember, kind: CastImageKind): string | undefined =>
  member.images?.find(image => image.kind === kind)?.src ??
  (kind === 'scene' ? undefined : member.portrait?.src);

/** Whether a story is one of a character: tied by name, or acted by who the character plays. */
export const storyOfMember = (story: UseCaseStory, member: CastMember): boolean =>
  member.stories.some(tie => tie.story === story.id) ||
  (member.actor !== undefined && member.actor === story.actor);

/** Whether a story is picked. With no pick, every story is. */
export const storyPicked = (
  story: UseCaseStory,
  facet: StoryFacet,
  members: readonly CastMember[] = []
): boolean => {
  if (!facet) return true;
  if (facet.kind === 'actor') return story.actor === facet.value;
  if (facet.kind === 'task') return story.tasks.some(task => task.id === facet.value);
  if (facet.kind === 'technology') return (story.technologies ?? []).includes(facet.value);
  const member = members.find(item => item.id === facet.value);
  return member !== undefined && storyOfMember(story, member);
};

/** The ids of the picked stories. With no pick, none: nothing is lit. */
export const pickedStoriesOf = (data: UseCaseViewData, facet: StoryFacet): string[] =>
  facet
    ? data.stories
        .filter(story => storyPicked(story, facet, data.cast?.members))
        .map(story => story.id)
    : [];

const countOf = (data: UseCaseViewData, facet: NonNullable<StoryFacet>): number =>
  pickedStoriesOf(data, facet).length;

/** Who acts in the stories, in the order they first appear. */
export const actorFacetsOf = (data: UseCaseViewData): FacetEntry[] =>
  [...new Set(data.stories.map(story => story.actor))].map(actor => ({
    id: actor,
    label: actor,
    count: countOf(data, { kind: 'actor', value: actor }),
  }));

/** The characters of the cast, with the avatar of each. */
export const memberFacetsOf = (data: UseCaseViewData): FacetEntry[] =>
  (data.cast?.members ?? []).map(member => ({
    id: member.id,
    label: member.name,
    detail: member.role,
    image: castImageOf(member, 'avatar'),
    count: countOf(data, { kind: 'member', value: member.id }),
  }));

/** The technologies the view declares, with how many stories cite each. */
export const technologyFacetsOf = (data: UseCaseViewData): FacetEntry[] =>
  (data.technologies ?? []).map(technology => ({
    id: technology.id,
    label: technology.label,
    hint: technology.description,
    count: countOf(data, { kind: 'technology', value: technology.id }),
  }));

/** The number of a task, without the prefix the tracker gives its id (`task-018` → `018`). */
export const taskNumberOf = (id: string): string => id.replace(/^[^\d]*(?=\d)/, '');

/** Every task: the ones the stories cite and the ones the view lists, once each, by id. */
export const tasksOf = (data: UseCaseViewData): StoryTask[] => {
  const tasks = new Map<string, StoryTask>();
  for (const task of data.tasks ?? []) tasks.set(task.id, task);
  for (const story of data.stories)
    for (const task of story.tasks) tasks.set(task.id, { ...tasks.get(task.id), ...task });
  return [...tasks.values()].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
};

/** The tasks, with how many stories cite each. One that cites none says so. */
export const taskFacetsOf = (data: UseCaseViewData, citesNoStory: string): FacetEntry[] =>
  tasksOf(data).map(task => {
    const count = countOf(data, { kind: 'task', value: task.id });
    const hint = [task.title, count === 0 ? citesNoStory : undefined].filter(Boolean).join(' — ');
    return {
      id: task.id,
      label: taskNumberOf(task.id),
      count,
      code: true,
      hint: hint || undefined,
    };
  });

/** The text of a story in stretches: the marked one, or the title as it is. */
export const segmentsOf = (story: Pick<UseCaseStory, 'title' | 'text'>): readonly StorySegment[] =>
  story.text?.length ? story.text : [{ text: story.title }];

/** A chapter of the document: a scenario and its stories, in the order of the view. */
export interface DocumentChapter {
  readonly scenario: UseCaseScenario;
  readonly stories: readonly UseCaseStory[];
}

/** The chapters of the document: the scenarios that have a story. */
export const chaptersOf = (data: UseCaseViewData): DocumentChapter[] =>
  scenariosOf(data)
    .map(entry => ({
      scenario: entry.scenario,
      stories: entry.useCases.flatMap(useCase => useCase.stories),
    }))
    .filter(chapter => chapter.stories.length > 0);

/** The stories as the items of a reader, in the order of the chapters. */
export const readerItemsOf = (data: UseCaseViewData): ReaderItem[] =>
  chaptersOf(data).flatMap(chapter =>
    chapter.stories.map(story => ({
      id: story.id,
      title: story.title,
      subtitle: story.actor,
      number: shortIdOf(story),
    }))
  );

/** How many sheets the document has: the cover, the definitions, a chapter each and the validation. */
export const sheetCountOf = (data: UseCaseViewData): number =>
  2 + chaptersOf(data).length + (data.document?.record ? 1 : 0);

/** The stage a surface of a story has reached, as the reader shows it. */
export const surfaceStageOf = (
  data: UseCaseViewData,
  surface: UseCaseStory['surfaces'][number],
  notStarted: string
): string =>
  data.branching?.stages.find(stage => stage.id === surface.stage)?.label ??
  (surface.stage ? surface.stage : notStarted);

export { dayOf, surfaceKeyOf };
