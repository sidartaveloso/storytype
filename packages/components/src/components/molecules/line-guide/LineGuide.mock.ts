import { useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
import type {
  LineGuideEmits,
  LineGuideModels,
  LineGuideProps,
  LineGuideType,
} from './LineGuide.types';

/** The guide of the sample line. */
export const lineGuideMock: LineGuideProps = {
  stations: useCaseViewMock.stations,
  badges: useCaseViewMock.badges,
  scenarios: useCaseViewMock.scenarios,
  provenance: useCaseViewMock.provenance,
  glossary: useCaseViewMock.glossary,
  noPriority: useCaseViewMock.noPriority,
  generatedAt: useCaseViewMock.generatedAt,
};

/** Open from the start. */
export const lineGuideOpenModels: LineGuideModels = { open: true };

export const generateMockData = (): LineGuideType => {
  const props: LineGuideProps = { ...lineGuideMock };
  const models: LineGuideModels = { open: false };
  const emits = (() => undefined) as LineGuideEmits;
  return { props, models, emits } satisfies LineGuideType as LineGuideType;
};
