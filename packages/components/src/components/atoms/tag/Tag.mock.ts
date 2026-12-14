import type { TagEmits, TagModels, TagProps, TagType } from './Tag.types';

/** Where a story is: the station, outlined. */
export const tagMock: TagProps = { label: '5. In use', variant: 'outline' };

/** One of each look, as the use case view uses them. */
export const tagVariantsMock: readonly TagProps[] = [
  { label: '5. In use ›', variant: 'outline' },
  { label: 'Simulated outside service', variant: 'dashed', hint: 'The bank is simulated.' },
  { label: 'Priority 1', variant: 'soft', hint: 'It is what the first week needs.' },
  { label: 'No priority', variant: 'muted' },
  { label: 'Socrates', variant: 'plain' },
];

export const generateMockData = (): TagType => {
  const props: TagProps = { ...tagMock };
  const models: TagModels = {};
  const emits = {} as TagEmits;
  return { props, models, emits } satisfies TagType as TagType;
};
