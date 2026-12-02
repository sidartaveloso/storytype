import type {
  SimpleTermEmits,
  SimpleTermModels,
  SimpleTermProps,
  SimpleTermType,
} from './SimpleTerm.types';

/** A legal term and its everyday wording. */
export const simpleTermMock: SimpleTermProps = {
  term: 'the Contracting Party',
  simple: 'you',
};

/** The same term, forced to the simple version. */
export const simpleTermForcedMock: SimpleTermProps = { ...simpleTermMock, simpleReading: true };

/** A term with no simple version: it always shows the original. */
export const simpleTermWithoutSimpleMock: SimpleTermProps = { term: 'force majeure' };

export const generateMockData = (): SimpleTermType => {
  const props: SimpleTermProps = { ...simpleTermMock };
  const models: SimpleTermModels = {};
  const emits: SimpleTermEmits = {};

  return { props, models, emits } satisfies SimpleTermType as SimpleTermType;
};
