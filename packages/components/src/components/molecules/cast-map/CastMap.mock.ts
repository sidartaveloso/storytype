import { USE_CASE_READER_LABELS_PT_BR } from '../../../utils/use-case-reader/use-case-reader';
import {
  SAMPLE_CAST_MAP,
  useCaseReaderMock,
} from '../../../utils/use-case-reader/use-case-reader.mock';
import type { CastMapEmits, CastMapModels, CastMapProps, CastMapType } from './CastMap.types';

/** The cast map of the sample: the regular orders, the diner tells the cook. */
export const castMapMock: CastMapProps = {
  map: SAMPLE_CAST_MAP,
  members: useCaseReaderMock.cast?.members ?? [],
  counts: { socrates: 4, plato: 6, diogenes: 2 },
};

/** The same map with a character picked. */
export const castMapSelectedMock: CastMapProps = { ...castMapMock, selected: 'plato' };

/** The texts of the map in Brazilian Portuguese. */
export const castMapPtBrMock: CastMapProps = {
  ...castMapMock,
  labels: USE_CASE_READER_LABELS_PT_BR,
};

/** A line cites a character the cast does not have: the stop drops out. */
export const castMapUnknownMemberMock: CastMapProps = {
  ...castMapMock,
  map: {
    system: SAMPLE_CAST_MAP.system,
    lines: [
      {
        nodes: [
          { kind: 'member', member: 'nobody' },
          { kind: 'system' },
          { kind: 'member', member: 'plato' },
        ],
        links: ['asks', 'tells'],
      },
    ],
  },
};

export const generateMockData = (): CastMapType => {
  const props: CastMapProps = { ...castMapMock };
  const models: CastMapModels = {};
  const emits = (() => undefined) as CastMapEmits;
  return { props, models, emits } satisfies CastMapType as CastMapType;
};
