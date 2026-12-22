import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import {
  useCaseViewBranchedMock,
  useCaseViewMock,
} from '../../../utils/use-case-view/use-case-view.mock';
import type {
  UseCaseViewEmits,
  UseCaseViewModels,
  UseCaseViewProps,
  UseCaseViewType,
} from './UseCaseView.types';

/** The sample view, in English. */
export const useCaseViewPropsMock: UseCaseViewProps = {
  data: useCaseViewMock,
  markedBadge: 'simulated',
};

/** The same view with the texts in Brazilian Portuguese. */
export const useCaseViewPortugueseMock: UseCaseViewProps = {
  ...useCaseViewPropsMock,
  labels: USE_CASE_LABELS_PT_BR,
};

/** The sample with the line opening into one branch per surface at "In use". */
export const useCaseViewBranchedPropsMock: UseCaseViewProps = {
  ...useCaseViewPropsMock,
  data: useCaseViewBranchedMock,
};

export const generateMockData = (): UseCaseViewType => {
  const props: UseCaseViewProps = { ...useCaseViewPropsMock };
  const models: UseCaseViewModels = {};
  const emits = {} as UseCaseViewEmits;
  return { props, models, emits } satisfies UseCaseViewType as UseCaseViewType;
};
