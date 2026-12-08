import { SAMPLE_STATIONS, useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
import type { StoryEvidence } from '../../../utils/use-case-view/use-case-view.types';
import type {
  EvidenceTrailEmits,
  EvidenceTrailModels,
  EvidenceTrailProps,
  EvidenceTrailType,
} from './EvidenceTrail.types';

const evidencesOf = (id: string): readonly StoryEvidence[] =>
  useCaseViewMock.evidences?.stories[id] ?? [];

/** The centres of `count` stations spread over a card from `left`, `step` apart. */
export const evidenceTrailCenters = (
  left: number,
  step: number,
  count = SAMPLE_STATIONS.length
): number[] => Array.from({ length: count }, (_, index) => left + 13 + index * step);

/** HU-HD-04: captures up to station 4, over a wide card (aligned with the stations). */
export const evidenceTrailMock: EvidenceTrailProps = {
  storyId: 'HU-HD-04',
  evidences: evidencesOf('HU-HD-04'),
  stationCount: SAMPLE_STATIONS.length,
  moment: useCaseViewMock.evidences?.moment,
  centers: evidenceTrailCenters(40, 160),
  container: { left: 24, top: 240, width: 1140, bottom: 520 },
  row: { left: 40, top: 430, width: 1100, bottom: 456 },
  visible: true,
  teleportTo: null,
};

/** The same story over a narrow card: the captures become a grid. */
export const evidenceTrailCompactMock: EvidenceTrailProps = {
  ...evidenceTrailMock,
  centers: evidenceTrailCenters(40, 90),
  container: { left: 24, top: 240, width: 660, bottom: 620 },
};

export const generateMockData = (): EvidenceTrailType => {
  const props: EvidenceTrailProps = { ...evidenceTrailMock };
  const models: EvidenceTrailModels = {};
  const emits = {} as EvidenceTrailEmits;
  return { props, models, emits } satisfies EvidenceTrailType as EvidenceTrailType;
};
