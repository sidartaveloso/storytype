import { SAMPLE_STATIONS, SAMPLE_STORIES } from '../../../utils/use-case-view/use-case-view.mock';
import type {
  StationRailEmits,
  StationRailModels,
  StationRailProps,
  StationRailType,
} from './StationRail.types';

const storiesOf = (useCase: string) => SAMPLE_STORIES.filter(story => story.useCase === useCase);

/** The orders: three stories, one of them with part at the next station. */
export const stationRailMock: StationRailProps = {
  stations: SAMPLE_STATIONS,
  stories: storiesOf('orders'),
  useCaseTitle: 'The orders',
};

/** The tab: two stories pass with a simulated outside service. */
export const stationRailMarkedMock: StationRailProps = {
  stations: SAMPLE_STATIONS,
  stories: storiesOf('tab'),
  useCaseTitle: 'The tab',
  markedBadge: 'simulated',
};

/** The orders, with the stories of Socrates lit. */
export const stationRailLitMock: StationRailProps = {
  ...stationRailMock,
  litStories: ['HU-AD-01', 'HU-AD-02'],
};

export const generateMockData = (): StationRailType => {
  const props: StationRailProps = { ...stationRailMock };
  const models: StationRailModels = {};
  const emits = {} as StationRailEmits;
  return { props, models, emits } satisfies StationRailType as StationRailType;
};
