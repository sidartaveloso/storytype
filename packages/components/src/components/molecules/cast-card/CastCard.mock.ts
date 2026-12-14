import { SAMPLE_CAST, SAMPLE_STORIES } from '../../../utils/use-case-view/use-case-view.mock';
import type { CastMember } from '../../../utils/use-case-view/use-case-view.types';
import type { CastCardEmits, CastCardModels, CastCardProps, CastCardType } from './CastCard.types';

const member = (id: string): CastMember => {
  const found = SAMPLE_CAST.find(item => item.id === id);
  if (!found) throw new Error(`No sample character ${id}`);
  return found;
};

/** The title of every sample story, by its id. */
export const castCardStoryTitles: Readonly<Record<string, string>> = Object.fromEntries(
  SAMPLE_STORIES.map(story => [story.id, story.title])
);

/** Socrates: a portrait, four stories, two of them also read from the code. */
export const castCardMock: CastCardProps = {
  member: member('socrates'),
  storyTitles: castCardStoryTitles,
  totalStories: SAMPLE_STORIES.length,
};

/** Aristotle: only from the cast, in no test. */
export const castCardNoTestMock: CastCardProps = { ...castCardMock, member: member('aristotle') };

/** Thales: no portrait (the initials) and no story. */
export const castCardNoPortraitMock: CastCardProps = { ...castCardMock, member: member('thales') };

/** A real person, not fiction. */
export const castCardRealPersonMock: CastCardProps = {
  ...castCardMock,
  member: { ...member('diogenes'), realPerson: true },
};

export const generateMockData = (): CastCardType => {
  const props: CastCardProps = { ...castCardMock };
  const models: CastCardModels = {};
  const emits = {} as CastCardEmits;
  return { props, models, emits } satisfies CastCardType as CastCardType;
};
