import { useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
import type {
  UseCaseCardEmits,
  UseCaseCardModels,
  UseCaseCardProps,
  UseCaseCardType,
} from './UseCaseCard.types';

const view = useCaseViewMock;
const useCaseOf = (id: string) => {
  const found = view.useCases.find(item => item.id === id);
  if (!found) throw new Error(`No sample use case ${id}`);
  return found;
};
const storiesOf = (id: string) => view.stories.filter(story => story.useCase === id);
const priorityOf = (id: string) => view.priorities.find(item => item.useCases.includes(id)) ?? null;

const cardOf = (id: string): UseCaseCardProps => ({
  useCase: useCaseOf(id),
  stories: storiesOf(id),
  stations: view.stations,
  badges: view.badges,
  priority: priorityOf(id),
  noPriority: view.noPriority,
});

/** The orders, with priority 1. */
export const useCaseCardMock: UseCaseCardProps = {
  ...cardOf('orders'),
  evidenceStories: Object.keys(view.evidences?.stories ?? {}),
};

/** The tab, with the stories that pass with a simulated outside service marked. */
export const useCaseCardMarkedMock: UseCaseCardProps = {
  ...cardOf('tab'),
  markedBadge: 'simulated',
};

/** The stock, with no priority. */
export const useCaseCardNoPriorityMock: UseCaseCardProps = cardOf('stock');

/** The tab under the filter of the badge: only the stories with it are listed. */
export const useCaseCardFilteredMock: UseCaseCardProps = {
  ...useCaseCardMarkedMock,
  filter: { kind: 'badge', value: 'simulated' },
};

export const generateMockData = (): UseCaseCardType => {
  const props: UseCaseCardProps = { ...useCaseCardMock };
  const models: UseCaseCardModels = { open: false };
  const emits = {} as UseCaseCardEmits;
  return { props, models, emits } satisfies UseCaseCardType as UseCaseCardType;
};
