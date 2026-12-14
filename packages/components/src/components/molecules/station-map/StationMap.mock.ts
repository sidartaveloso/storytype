import { useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
import type {
  StationMapEmits,
  StationMapModels,
  StationMapProps,
  StationMapType,
} from './StationMap.types';

/** The map of the sample line, with no station chosen. */
export const stationMapMock: StationMapProps = {
  stations: useCaseViewMock.stations,
  stories: useCaseViewMock.stories,
};

/** The fourth station chosen, with a note under it. */
export const stationMapSelectedMock: StationMapProps = {
  ...stationMapMock,
  selected: 3,
  notes: { 3: '2 with a simulated outside service' },
};

/** Four stations only: two on each row. */
export const stationMapShortMock: StationMapProps = {
  stations: useCaseViewMock.stations.slice(0, 4),
  stories: useCaseViewMock.stories.filter(story => story.station < 4),
};

export const generateMockData = (): StationMapType => {
  const props: StationMapProps = { ...stationMapMock };
  const models: StationMapModels = {};
  const emits = {} as StationMapEmits;
  return { props, models, emits } satisfies StationMapType as StationMapType;
};
