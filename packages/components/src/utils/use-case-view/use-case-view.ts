import type {
  MapStop,
  RailStop,
  StorySurface,
  SurfaceBranch,
  UseCase,
  UseCaseBranching,
  UseCaseFilter,
  UseCaseLabels,
  UseCaseScenario,
  UseCaseStory,
  UseCaseViewData,
  ViewSurface,
} from './use-case-view.types';

/** A day as the reader reads it (`2026-12-08` → `08/12/2026`). */
export const dayOf = (iso: string): string => iso.slice(0, 10).split('-').reverse().join('/');

const plural =
  (one: string, many: string): ((count: number) => string) =>
  count =>
    `${count} ${count === 1 ? one : many}`;

/** The texts of the view in English. */
export const USE_CASE_LABELS: UseCaseLabels = {
  stories: plural('story', 'stories'),
  storiesStopped: plural('story stopped', 'stories stopped'),
  allPassed: 'all have passed',
  somePassed: (passed, total) => `${passed} of ${total} have passed`,
  noneArrived: 'none has arrived',
  legendOccupied: 'a story is stopped here',
  legendPassed: 'already passed',
  legendNotReached: 'nobody arrived',
  legendAhead: 'with part already at the next station',
  legendBadged: 'with a simulated outside service',
  whereStoriesAre: count => `Where the ${count} stories are`,
  priorityOrder: 'Priority order',
  markedNote: count => `${count} with a simulated outside service`,
  mapTitle: 'Map of the production line',
  mapHint: 'Click to see only the use cases with a story here.',
  mapStation: (position, label, count) =>
    `Station ${position}, ${label}: ${count} stories stopped.`,
  filterBy: 'Show only the use cases with a story at',
  showAll: 'Show everything again',
  explanation: 'What each station means and what can be trusted',
  generatedOn: date => `Made on ${date.slice(0, 10)}.`,
  noPriorityTitle: 'No priority',
  priority: order => `Priority ${order}`,
  noPriority: 'No priority',
  priorityStories: (count, withoutTask) =>
    `${count} ${count === 1 ? 'story' : 'stories'}; ${withoutTask} with no open task citing it.`,
  rail: useCase => `Production line of ${useCase}`,
  offLine: 'Out of the line',
  reachesBy: surfaces => `Reaches people through: ${surfaces}.`,
  noSurface: 'No surface yet.',
  surfaceStatus: { ready: 'ready', partial: 'in part', missing: 'missing' },
  pendingTasks: tasks => `Open tasks citing it: ${tasks}`,
  noPendingTask: 'No open task cites this story',
  station: (position, label) => `Station ${position}: ${label}`,
  withPartAhead: ', with part at the next one',
  goToStory: 'Go to the story',
  characters: 'Characters:',
  noCharacter: 'No character in the cast',
  emptyScenario: 'No use case of this scenario fits the chosen filter.',
  castTitle: 'Cast',
  castLead:
    'The characters that name the examples. Hover a character to light up their stories on the line. The tie comes from the cast, from the code or from both: each card says where.',
  castPending: 'What is missing',
  castComplete:
    'Nothing is missing: every actor has a character, every character is in a test and every story has a character.',
  castStoriesOf: name => `Stories of ${name}`,
  castMember: (name, count, total) => `${name}, ${count} of ${total} stories`,
  castFromCode: count => `(${count} also read from the code)`,
  castOnlyCast: '(only from the cast)',
  castNoTest: 'Not in any test',
  castTests: count => `In ${count} ${count === 1 ? 'test file' : 'test files'}`,
  castRealPerson: '(real person)',
  portraitOf: name => `Portrait of ${name}`,
  portraits: 'Portraits:',
  by: author => `by ${author}`,
  evidence: '▶ evidence',
  evidenceOf: story => `See the evidence of ${story}, station by station`,
  evidenceTrail: (story, moment) =>
    `${story} · the evidence of each station, at the same moment${moment ? `: ${moment}` : ''}. Click to enlarge.`,
  openCapture: (position, label, caption) => `${position}. ${label}: ${caption}. Open the capture.`,
  evidenceEmpty: 'no evidence',
  evidenceSource: (source, date, commit) =>
    `Source: ${source} · made on ${date.slice(0, 10)}, on commit ${commit}`,
  branchesTitle: station => `${station}: one branch per surface`,
  branchesHint: 'Click a surface to see only the use cases whose branch there is not done.',
  branchOf: (surface, done, total) => `${surface}: ${done} of ${total} at the end of the branch.`,
  branchStage: (stage, count) => `${stage}: ${count}`,
  notStarted: 'not started',
  surfacesTitle: 'Stories by surface',
  surfacesLead:
    'Each cell is the stage the branch of that surface has reached for the story. Hover for why.',
  storyColumn: 'Story',
  surfaceColumn: surface => `Show only the use cases whose branch on ${surface} is not done`,
  heldBy: (surface, stage) => `Held by ${surface}, at “${stage}”.`,
  previousStation: 'Previous station (←)',
  nextStation: 'Next station (→)',
  close: 'Close (Esc)',
};

const pluralPt =
  (one: string, many: string): ((count: number) => string) =>
  count =>
    `${count} ${count === 1 ? one : many}`;

/** The texts of the view in Brazilian Portuguese. */
export const USE_CASE_LABELS_PT_BR: UseCaseLabels = {
  stories: pluralPt('história', 'histórias'),
  storiesStopped: pluralPt('história parada', 'histórias paradas'),
  allPassed: 'todas já passaram',
  somePassed: (passed, total) => `${passed} de ${total} já passaram`,
  noneArrived: 'nenhuma chegou',
  legendOccupied: 'há história parada',
  legendPassed: 'já passaram',
  legendNotReached: 'ninguém chegou',
  legendAhead: 'já com parte na estação seguinte',
  legendBadged: 'com serviço de fora simulado',
  whereStoriesAre: count => `Onde as ${count} histórias estão`,
  priorityOrder: 'Ordem de prioridade',
  markedNote: count => `${count} com serviço de fora simulado`,
  mapTitle: 'Mapa da linha de produção',
  mapHint: 'Toque para ver só os casos com história aqui.',
  mapStation: (position, label, count) =>
    `Estação ${position}, ${label}: ${count} histórias paradas.`,
  filterBy: 'Ver só os casos com história em',
  showAll: 'Mostrar tudo de novo',
  explanation: 'O que é cada estação e em que dá para confiar',
  generatedOn: date => `Gerada em ${dayOf(date)}.`,
  noPriorityTitle: 'Sem prioridade',
  priority: order => `Prioridade ${order}`,
  noPriority: 'Sem prioridade',
  priorityStories: (count, withoutTask) =>
    `${count} ${count === 1 ? 'história' : 'histórias'}; ${withoutTask} sem task aberta que a cite.`,
  rail: useCase => `Linha de produção de ${useCase}`,
  offLine: 'Fora da linha',
  reachesBy: surfaces => `Chega por: ${surfaces}.`,
  noSurface: 'Ainda sem superfície.',
  surfaceStatus: { ready: 'pronta', partial: 'em parte', missing: 'falta' },
  pendingTasks: tasks => `Tasks abertas que citam: ${tasks}`,
  noPendingTask: 'Nenhuma task aberta cita esta história',
  station: (position, label) => `Estação ${position}: ${label}`,
  withPartAhead: ', com parte na seguinte',
  goToStory: 'Ir para a história',
  characters: 'Personagens:',
  noCharacter: 'Sem personagem no elenco',
  emptyScenario: 'Nenhum caso deste cenário entra no filtro escolhido.',
  castTitle: 'Elenco',
  castLead:
    'Os personagens que dão nome aos exemplos. Passe o mouse num personagem para acender as histórias dele na linha de produção. A ligação vem do elenco, do código ou dos dois: cada cartão diz de onde.',
  castPending: 'O que falta',
  castComplete:
    'Nada falta: todo ator tem personagem, todo personagem aparece em teste e toda história tem personagem.',
  castStoriesOf: name => `Histórias de ${name}`,
  castMember: (name, count, total) => `${name}, ${count} de ${total} histórias`,
  castFromCode: count => `(${count} também lidas do código)`,
  castOnlyCast: '(só do elenco)',
  castNoTest: 'Não aparece em nenhum teste',
  castTests: count =>
    `Aparece em ${count} ${count === 1 ? 'arquivo de teste' : 'arquivos de teste'}`,
  castRealPerson: '(pessoa real)',
  portraitOf: name => `Retrato de ${name}`,
  portraits: 'Retratos:',
  by: author => `por ${author}`,
  evidence: '▶ evidências',
  evidenceOf: story => `Ver as evidências de ${story}, estação a estação`,
  evidenceTrail: (story, moment) =>
    `${story} · a evidência de cada estação, no mesmo momento${moment ? `: ${moment}` : ''}. Clique para ampliar.`,
  openCapture: (position, label, caption) => `${position}. ${label}: ${caption}. Abrir a captura.`,
  evidenceEmpty: 'sem evidência',
  evidenceSource: (source, date, commit) =>
    `Fonte: ${source} · gerada em ${dayOf(date)}, sobre o commit ${commit}`,
  branchesTitle: station => `${station}: um ramo por superfície`,
  branchesHint: 'Toque numa superfície para ver só os casos cujo ramo nela não terminou.',
  branchOf: (surface, done, total) => `${surface}: ${done} de ${total} no fim do ramo.`,
  branchStage: (stage, count) => `${stage}: ${count}`,
  notStarted: 'não começou',
  surfacesTitle: 'Histórias por superfície',
  surfacesLead:
    'Cada célula é a etapa a que o ramo daquela superfície chegou para a história. Passe o mouse para ver o porquê.',
  storyColumn: 'História',
  surfaceColumn: surface => `Ver só os casos cujo ramo em ${surface} não terminou`,
  heldBy: (surface, stage) => `Segura pelo ramo ${surface}, em “${stage}”.`,
  previousStation: 'Estação anterior (←)',
  nextStation: 'Próxima estação (→)',
  close: 'Fechar (Esc)',
};

/** The labels a component uses: the defaults with what was passed over them. */
export const useCaseLabels = (labels?: Partial<UseCaseLabels>): UseCaseLabels => ({
  ...USE_CASE_LABELS,
  ...labels,
});

/** The text on the chip of a story: `shortId`, or the id without its first segment. */
export const shortIdOf = (story: Pick<UseCaseStory, 'id' | 'shortId'>): string =>
  story.shortId ?? story.id.replace(/^[^-]+-/, '');

/** The open tasks that cite the story. */
export const pendingTasksOf = (story: UseCaseStory): UseCaseStory['tasks'] =>
  story.tasks.filter(task => task.open);

/** Whether the story still needs a task: before the last station, with no open task. */
export const lacksTask = (story: UseCaseStory, stationCount: number): boolean =>
  story.station < stationCount - 1 && pendingTasksOf(story).length === 0;

/** The stations of the rail of one use case, from its stories. */
export const railOf = (stories: readonly UseCaseStory[], stationCount: number): RailStop[] => {
  const furthestBehind = Math.min(...stories.map(story => story.station));
  return Array.from({ length: stationCount }, (_, index) => {
    const here = stories.filter(story => story.station === index);
    const passed = stories.filter(story => story.station > index).length;
    const state =
      here.length > 0
        ? 'occupied'
        : index < furthestBehind
          ? 'passed'
          : passed > 0
            ? 'partial'
            : 'ahead';
    return { index, state, stories: here, passed, total: stories.length };
  });
};

/** The mark inside the point of a stop: ✓ passed, ◐ partly passed, the number otherwise. */
export const markOf = (stop: Pick<RailStop, 'index' | 'state'>): string =>
  stop.state === 'passed' ? '✓' : stop.state === 'partial' ? '◐' : String(stop.index + 1);

/** The options of the map layout. */
export interface MapLayoutOptions {
  /** The width of the drawing. Default 1180. */
  readonly width?: number;
  /** The height of the drawing. Default 400. */
  readonly height?: number;
  /** The widest gap between two stations in a row. Default 290. */
  readonly maxGap?: number;
}

/** The size of the drawing of the map. */
export const MAP_SIZE = { width: 1180, height: 400, maxGap: 290 } as const;

/**
 * The stations on the map: the first half on the top row, left to right, the
 * rest on the bottom row, right to left, as a road that turns back.
 */
export const mapOf = (
  stories: readonly UseCaseStory[],
  stationCount: number,
  options: MapLayoutOptions = {}
): MapStop[] => {
  const width = options.width ?? MAP_SIZE.width;
  const height = options.height ?? MAP_SIZE.height;
  const maxGap = options.maxGap ?? MAP_SIZE.maxGap;
  const perRow = Math.ceil(stationCount / 2);
  const gap = perRow > 1 ? Math.min(maxGap, (width - 240) / (perRow - 1)) : 0;
  const top = height * 0.225;
  const bottom = height * 0.725;
  const furthest = Math.max(
    -1,
    ...stories.filter(story => !story.offLine).map(story => story.station)
  );
  return Array.from({ length: stationCount }, (_, index) => {
    const onTop = index < perRow;
    // The bottom row starts under the last column of the top one, coming back.
    const column = onTop ? index : 2 * perRow - 1 - index;
    const count = stories.filter(story => story.station === index && !story.offLine).length;
    const state = count > 0 ? 'occupied' : index < furthest ? 'passed' : 'ahead';
    return {
      index,
      state,
      count,
      x: 120 + column * gap,
      y: onTop ? top : bottom,
      radius: 26 + Math.min(18, Math.sqrt(count) * 3.2),
    };
  });
};

/** The road through the stations of the map, as an SVG path. */
export const roadOf = (stops: readonly Pick<MapStop, 'x' | 'y'>[]): string =>
  stops
    .map((stop, index) => {
      if (index === 0) return `M ${stop.x} ${stop.y}`;
      const before = stops[index - 1] as Pick<MapStop, 'x' | 'y'>;
      if (before.y !== stop.y) {
        return `C ${before.x + 150} ${before.y}, ${stop.x + 150} ${stop.y}, ${stop.x} ${stop.y}`;
      }
      const middle = (before.x + stop.x) / 2;
      const wave = index % 2 === 0 ? -34 : 34;
      return `Q ${middle} ${stop.y + wave}, ${stop.x} ${stop.y}`;
    })
    .join(' ');

/** A use case with its stories, in the order of the data. */
export interface UseCaseWithStories {
  readonly useCase: UseCase;
  readonly stories: readonly UseCaseStory[];
}

/** A scenario with its use cases, in the order of the data. */
export interface ScenarioWithUseCases {
  readonly scenario: UseCaseScenario;
  readonly useCases: readonly UseCaseWithStories[];
}

/** The scenarios, each with the use cases that have stories. */
export const scenariosOf = (data: UseCaseViewData): ScenarioWithUseCases[] =>
  data.scenarios
    .map(scenario => ({
      scenario,
      useCases: data.useCases
        .filter(useCase => useCase.scenario === scenario.id)
        .map(useCase => ({
          useCase,
          stories: data.stories.filter(
            story => story.scenario === scenario.id && story.useCase === useCase.id
          ),
        }))
        .filter(entry => entry.stories.length > 0),
    }))
    .filter(entry => entry.useCases.length > 0);

/** The key of a surface across stories: its id, or its label. */
export const surfaceKeyOf = (surface: Pick<StorySurface, 'id' | 'label'>): string =>
  surface.id ?? surface.label;

/** The surfaces of the view, in the order they first appear in the stories. */
export const surfacesOf = (stories: readonly UseCaseStory[]): ViewSurface[] => {
  const seen = new Map<string, ViewSurface>();
  for (const story of stories) {
    for (const surface of story.surfaces) {
      const id = surfaceKeyOf(surface);
      if (!seen.has(id)) seen.set(id, { id, label: surface.label });
    }
  }
  return [...seen.values()];
};

/** The position of the stage a surface has reached: -1 when it has not even reached the first. */
export const stageIndexOf = (
  surface: Pick<StorySurface, 'stage'>,
  branching: Pick<UseCaseBranching, 'stages'>
): number => branching.stages.findIndex(stage => stage.id === surface.stage);

/** Whether the branch of the surface has reached the last stage. */
export const branchDone = (
  surface: Pick<StorySurface, 'stage'>,
  branching: Pick<UseCaseBranching, 'stages'>
): boolean => stageIndexOf(surface, branching) === branching.stages.length - 1;

/** The surface that holds the story: the one whose branch is furthest behind, while any is not done. */
export const holdingSurfaceOf = (
  story: Pick<UseCaseStory, 'surfaces'>,
  branching: Pick<UseCaseBranching, 'stages'>
): StorySurface | undefined =>
  story.surfaces
    .filter(surface => !branchDone(surface, branching))
    .reduce<StorySurface | undefined>(
      (behind, surface) =>
        !behind || stageIndexOf(surface, branching) < stageIndexOf(behind, branching)
          ? surface
          : behind,
      undefined
    );

/** The branch of each surface: how many stories of the line are at each stage. */
export const branchesOf = (
  stories: readonly UseCaseStory[],
  branching: Pick<UseCaseBranching, 'stages'>
): SurfaceBranch[] => {
  const inLine = stories.filter(story => !story.offLine);
  return surfacesOf(inLine).map(surface => {
    const here = inLine.flatMap(story =>
      story.surfaces.filter(item => surfaceKeyOf(item) === surface.id)
    );
    return {
      surface,
      notStarted: here.filter(item => stageIndexOf(item, branching) < 0).length,
      stages: branching.stages.map(
        (_, index) => here.filter(item => stageIndexOf(item, branching) === index).length
      ),
      total: here.length,
    };
  });
};

/** Whether the story's branch on the surface is not done (no branching: the surface is not ready). */
const surfacePending = (
  story: UseCaseStory,
  surfaceId: string,
  branching: Pick<UseCaseBranching, 'stages'> | undefined
): boolean =>
  story.surfaces.some(
    surface =>
      surfaceKeyOf(surface) === surfaceId &&
      (branching ? !branchDone(surface, branching) : surface.status !== 'ready')
  );

/** Whether a use case stays in the view under the filter. */
export const useCaseFits = (
  stories: readonly UseCaseStory[],
  filter: UseCaseFilter,
  branching?: Pick<UseCaseBranching, 'stages'>
): boolean =>
  filter === null ||
  stories.some(story =>
    filter.kind === 'station'
      ? story.station === filter.value
      : filter.kind === 'badge'
        ? story.badges.includes(filter.value)
        : surfacePending(story, filter.value, branching)
  );

/** Whether a story stays in its list under the filter (badges and surfaces hide stories). */
export const storyFits = (
  story: UseCaseStory,
  filter: UseCaseFilter,
  branching?: Pick<UseCaseBranching, 'stages'>
): boolean =>
  filter?.kind === 'badge'
    ? story.badges.includes(filter.value)
    : filter?.kind === 'surface'
      ? surfacePending(story, filter.value, branching)
      : true;

/** The id of the use case on the page, to link to it from the priority order. */
export const useCaseAnchor = (useCase: Pick<UseCase, 'scenario' | 'id'>): string =>
  `${useCase.scenario}-${useCase.id}`;
