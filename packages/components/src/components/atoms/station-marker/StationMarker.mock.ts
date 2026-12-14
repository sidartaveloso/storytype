import type { StationState } from '../../../utils/use-case-view/use-case-view.types';
import type {
  StationMarkerEmits,
  StationMarkerModels,
  StationMarkerProps,
  StationMarkerType,
} from './StationMarker.types';

/** A station with a story stopped at it. */
export const stationMarkerMock: StationMarkerProps = {
  index: 2,
  state: 'occupied',
  hint: 'Proven in memory: 1 story stopped',
};

/** The four states, in the order of a rail. */
export const stationMarkerStatesMock: readonly StationMarkerProps[] = (
  ['passed', 'partial', 'occupied', 'ahead'] as const satisfies readonly StationState[]
).map((state, index) => ({ index, state, hint: state }));

export const generateMockData = (): StationMarkerType => {
  const props: StationMarkerProps = { ...stationMarkerMock };
  const models: StationMarkerModels = {};
  const emits = {} as StationMarkerEmits;
  return { props, models, emits } satisfies StationMarkerType as StationMarkerType;
};
