import { useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
import type { MapPanelEmits, MapPanelModels, MapPanelProps, MapPanelType } from './MapPanel.types';

/** The panel of the sample, with the simulated outside service as the mark. */
export const mapPanelMock: MapPanelProps = { data: useCaseViewMock, markedBadge: 'simulated' };

/** The panel with nothing marked. */
export const mapPanelUnmarkedMock: MapPanelProps = { data: useCaseViewMock };

/** The fourth station chosen. */
export const mapPanelStationModels: MapPanelModels = { filter: { kind: 'station', value: 3 } };

export const generateMockData = (): MapPanelType => {
  const props: MapPanelProps = { ...mapPanelMock };
  const models: MapPanelModels = { filter: null };
  const emits = (() => undefined) as MapPanelEmits;
  return { props, models, emits } satisfies MapPanelType as MapPanelType;
};
