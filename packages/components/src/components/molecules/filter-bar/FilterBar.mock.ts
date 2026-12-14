import { useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
import type {
  FilterBarEmits,
  FilterBarModels,
  FilterBarProps,
  FilterBarType,
} from './FilterBar.types';

/** The pills of the sample, discreet. */
export const filterBarMock: FilterBarProps = {
  stations: useCaseViewMock.stations,
  badges: useCaseViewMock.badges,
  stories: useCaseViewMock.stories,
};

/** The pills always in sight. */
export const filterBarVisibleMock: FilterBarProps = { ...filterBarMock, discreet: false };

/** The fourth station chosen. */
export const filterBarStationModels: FilterBarModels = { filter: { kind: 'station', value: 3 } };

/** The badge chosen. */
export const filterBarBadgeModels: FilterBarModels = {
  filter: { kind: 'badge', value: 'simulated' },
};

export const generateMockData = (): FilterBarType => {
  const props: FilterBarProps = { ...filterBarMock };
  const models: FilterBarModels = { filter: null };
  const emits = (() => undefined) as FilterBarEmits;
  return { props, models, emits } satisfies FilterBarType as FilterBarType;
};
