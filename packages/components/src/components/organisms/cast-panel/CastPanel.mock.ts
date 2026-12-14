import { SAMPLE_STORIES, useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
import type { UseCaseCast } from '../../../utils/use-case-view/use-case-view.types';
import type {
  CastPanelEmits,
  CastPanelModels,
  CastPanelProps,
  CastPanelType,
} from './CastPanel.types';

const sampleCast = useCaseViewMock.cast as UseCaseCast;

/** The cast of the sample, with its pending and the identity under the prism of the regulars. */
export const castPanelMock: CastPanelProps = {
  cast: sampleCast,
  pending: useCaseViewMock.pending ?? [],
  stories: SAMPLE_STORIES,
};

/** Nothing is missing. */
export const castPanelCompleteMock: CastPanelProps = {
  cast: { ...sampleCast, pending: [] },
  pending: [],
  stories: SAMPLE_STORIES,
};

export const generateMockData = (): CastPanelType => {
  const props: CastPanelProps = { ...castPanelMock };
  const models: CastPanelModels = {};
  const emits = {} as CastPanelEmits;
  return { props, models, emits } satisfies CastPanelType as CastPanelType;
};
