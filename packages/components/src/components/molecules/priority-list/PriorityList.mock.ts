import { useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
import type {
  PriorityListEmits,
  PriorityListModels,
  PriorityListProps,
  PriorityListType,
} from './PriorityList.types';

/** The priority order of the sample. */
export const priorityListMock: PriorityListProps = {
  priorities: useCaseViewMock.priorities,
  scenarios: useCaseViewMock.scenarios,
  useCases: useCaseViewMock.useCases,
  stories: useCaseViewMock.stories,
  stationCount: useCaseViewMock.stations.length,
};

export const generateMockData = (): PriorityListType => {
  const props: PriorityListProps = { ...priorityListMock };
  const models: PriorityListModels = {};
  const emits = (() => undefined) as PriorityListEmits;
  return { props, models, emits } satisfies PriorityListType as PriorityListType;
};
