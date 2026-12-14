import {
  IMAGE_EDIT_LABELS_PT_BR,
  type ImageEditBarEmits,
  type ImageEditBarModels,
  type ImageEditBarProps,
  type ImageEditBarType,
} from './ImageEditBar.types';

/** A collection of several images, the one in focus free to go either way. */
export const imageEditBarMock: ImageEditBarProps = {
  multiple: true,
  hasImage: true,
  canMoveBefore: true,
  canMoveAfter: true,
};

/** A field of a single image, already filled: upload becomes replace, nothing to move. */
export const imageEditBarSingleMock: ImageEditBarProps = {
  ...imageEditBarMock,
  multiple: false,
  canMoveBefore: false,
  canMoveAfter: false,
};

/** No permission at all: the bar does not even exist. */
export const imageEditBarNoPermissionsMock: ImageEditBarProps = {
  ...imageEditBarMock,
  permissions: { upload: false, chooseExisting: false, remove: false, reorder: false },
};

/** Every text in Brazilian Portuguese. */
export const imageEditBarPortugueseMock: ImageEditBarProps = {
  ...imageEditBarMock,
  labels: IMAGE_EDIT_LABELS_PT_BR,
};

export const generateMockData = (): ImageEditBarType => {
  const props: ImageEditBarProps = { ...imageEditBarMock };
  const models: ImageEditBarModels = {};
  const emits: ImageEditBarEmits = {} as ImageEditBarEmits;

  return { props, models, emits } satisfies ImageEditBarType as ImageEditBarType;
};
