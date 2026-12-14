import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import { useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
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

export const generateMockData = (): UseCaseViewType => {
  const props: UseCaseViewProps = { ...useCaseViewPropsMock };
  const models: UseCaseViewModels = {};
  const emits = {} as UseCaseViewEmits;
  return { props, models, emits } satisfies UseCaseViewType as UseCaseViewType;
};
