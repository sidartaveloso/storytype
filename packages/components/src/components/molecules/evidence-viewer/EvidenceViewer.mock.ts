import { useCaseViewMock } from '../../../utils/use-case-view/use-case-view.mock';
import type { UseCaseEvidences } from '../../../utils/use-case-view/use-case-view.types';
import type {
  EvidenceViewerEmits,
  EvidenceViewerModels,
  EvidenceViewerProps,
  EvidenceViewerType,
} from './EvidenceViewer.types';

const evidences = useCaseViewMock.evidences as UseCaseEvidences;

/** The second capture of HU-AD-01, open. */
export const evidenceViewerMock: EvidenceViewerProps = {
  storyId: 'HU-AD-01',
  evidences: evidences.stories['HU-AD-01'] ?? [],
  generatedAt: evidences.generatedAt,
  commit: evidences.commit,
  open: true,
  index: 1,
  teleportTo: null,
};

export const generateMockData = (): EvidenceViewerType => {
  const props: EvidenceViewerProps = { ...evidenceViewerMock };
  const models: EvidenceViewerModels = { open: true, index: 1 };
  const emits = {} as EvidenceViewerEmits;
  return { props, models, emits } satisfies EvidenceViewerType as EvidenceViewerType;
};
