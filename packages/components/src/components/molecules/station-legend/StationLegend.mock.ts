import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import type {
  StationLegendEmits,
  StationLegendModels,
  StationLegendProps,
  StationLegendType,
} from './StationLegend.types';

/** The whole key, in English. */
export const stationLegendMock: StationLegendProps = {};

/** Only the dots: a view with no chip ahead and no badge to mark. */
export const stationLegendDotsOnlyMock: StationLegendProps = {
  showAhead: false,
  showMarked: false,
};

/** The whole key, in Brazilian Portuguese. */
export const stationLegendPtBrMock: StationLegendProps = { labels: USE_CASE_LABELS_PT_BR };

export const generateMockData = (): StationLegendType => {
  const props: StationLegendProps = { ...stationLegendMock };
  const models: StationLegendModels = {};
  const emits = {} as StationLegendEmits;
  return { props, models, emits } satisfies StationLegendType as StationLegendType;
};
