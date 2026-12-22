import { USE_CASE_LABELS_PT_BR } from '../../../utils/use-case-view/use-case-view';
import {
  SAMPLE_BRANCH_STAGES,
  useCaseViewBranchedMock,
} from '../../../utils/use-case-view/use-case-view.mock';
import type {
  SurfaceTableEmits,
  SurfaceTableModels,
  SurfaceTableProps,
  SurfaceTableType,
} from './SurfaceTable.types';

/** The stories of the sample by surface. */
export const surfaceTableMock: SurfaceTableProps = {
  stages: SAMPLE_BRANCH_STAGES,
  stories: useCaseViewBranchedMock.stories,
};

/** With the MCP chosen. */
export const surfaceTableSelectedMock: SurfaceTableProps = { ...surfaceTableMock, selected: 'mcp' };

/** In Brazilian Portuguese. */
export const surfaceTablePtBrMock: SurfaceTableProps = {
  ...surfaceTableMock,
  labels: USE_CASE_LABELS_PT_BR,
};

export const generateMockData = (): SurfaceTableType => {
  const props: SurfaceTableProps = { ...surfaceTableMock };
  const models: SurfaceTableModels = {};
  const emits = {} as SurfaceTableEmits;
  return { props, models, emits } satisfies SurfaceTableType as SurfaceTableType;
};
