import { scenariosOf } from '../../../utils/use-case-view/use-case-view';
import { useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
import type {
  ScenarioSectionEmits,
  ScenarioSectionModels,
  ScenarioSectionProps,
  ScenarioSectionType,
} from './ScenarioSection.types';

const view = useCaseViewMock;
const sections = scenariosOf(view);

const sectionOf = (id: string): ScenarioSectionProps => {
  const found = sections.find(entry => entry.scenario.id === id);
  if (!found) throw new Error(`No sample scenario ${id}`);
  return {
    scenario: found.scenario,
    useCases: found.useCases,
    stations: view.stations,
    badges: view.badges,
    priorities: view.priorities,
    noPriority: view.noPriority,
    markedBadge: 'simulated',
    evidenceStories: Object.keys(view.evidences?.stories ?? {}),
  };
};

/** Lunch at the counter: three use cases, two of them with priority 1. */
export const scenarioSectionMock: ScenarioSectionProps = sectionOf('lunch');

/** The pantry: no priority, a story out of the line. */
export const scenarioSectionPantryMock: ScenarioSectionProps = sectionOf('pantry');

/** Lunch under the filter of station 1: no use case of it has a story there. */
export const scenarioSectionEmptyMock: ScenarioSectionProps = {
  ...scenarioSectionMock,
  filter: { kind: 'station', value: 0 },
};

/** Lunch under the filter of the badge: only the tab is left. */
export const scenarioSectionFilteredMock: ScenarioSectionProps = {
  ...scenarioSectionMock,
  filter: { kind: 'badge', value: 'simulated' },
};

export const generateMockData = (): ScenarioSectionType => {
  const props: ScenarioSectionProps = { ...scenarioSectionMock };
  const models: ScenarioSectionModels = {};
  const emits = {} as ScenarioSectionEmits;
  return { props, models, emits } satisfies ScenarioSectionType as ScenarioSectionType;
};
