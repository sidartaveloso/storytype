import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import {
  SAMPLE_BRANCH_STAGES,
  useCaseViewBranchedMock,
} from '../../../utils/use-case-view/use-case-view.mock';
import type {
  BranchMapEmits,
  BranchMapModels,
  BranchMapProps,
  BranchMapType,
} from './BranchMap.types';

/** The branches of the sample, at "In use". */
export const branchMapMock: BranchMapProps = {
  station: 'In use',
  stages: SAMPLE_BRANCH_STAGES,
  stories: useCaseViewBranchedMock.stories,
};

/** With the e-mail chosen. */
export const branchMapSelectedMock: BranchMapProps = { ...branchMapMock, selected: 'e-mail' };

/** In Brazilian Portuguese. */
export const branchMapPtBrMock: BranchMapProps = {
  ...branchMapMock,
  station: 'Na mão de quem usa',
  labels: USE_CASE_LABELS_PT_BR,
};

export const generateMockData = (): BranchMapType => {
  const props: BranchMapProps = { ...branchMapMock };
  const models: BranchMapModels = {};
  const emits = {} as BranchMapEmits;
  return { props, models, emits } satisfies BranchMapType as BranchMapType;
};
