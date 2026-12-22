import {
  actorFacetsOf,
  memberFacetsOf,
  taskFacetsOf,
} from '../../../utils/use-case-reader/use-case-reader';
import { useCaseReaderMock } from '../../../utils/use-case-reader/use-case-reader.mock';
import type {
  FacetListEmits,
  FacetListModels,
  FacetListProps,
  FacetListType,
} from './FacetList.types';

/** Who acts in the sample view, one per line. */
export const facetListMock: FacetListProps = {
  heading: 'Who acts',
  entries: actorFacetsOf(useCaseReaderMock),
};

/** The cast, with the avatar and the part of each character, and one picked. */
export const facetListCastMock: FacetListProps = {
  heading: 'Cast',
  entries: memberFacetsOf(useCaseReaderMock),
  selected: 'socrates',
};

/** The tasks as chips, by number: the dashed ones cite no story. */
export const facetListTasksMock: FacetListProps = {
  heading: 'Tasks',
  entries: taskFacetsOf(useCaseReaderMock, 'cites no story yet'),
  layout: 'chips',
};

export const generateMockData = (): FacetListType => {
  const props: FacetListProps = { ...facetListMock };
  const models: FacetListModels = {};
  const emits = (() => undefined) as FacetListEmits;
  return { props, models, emits } satisfies FacetListType as FacetListType;
};
