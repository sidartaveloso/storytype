import type { AvatarEmits, AvatarModels, AvatarProps, AvatarType } from './Avatar.types';

export const generateMockData = (): AvatarType => {
  const props: AvatarProps = {
    titulo: 'Sidarta Veloso',
    subtitulo: 'Designer & Developer',
    alt: 'Sidarta Veloso',
    size: 'md',
    tema: 'dark',
  };

  const models: AvatarModels = {};
  const emits: AvatarEmits = {};

  return {
    props,
    models,
    emits,
  } satisfies AvatarType as AvatarType;
};

/** A 3x4 portrait in grey, with the credit of the picture, as on a cast card. */
export const avatarPortraitMock: AvatarProps = {
  titulo: 'Socrates',
  imagem: 'use-case-view/portraits/socrates.jpg',
  alt: 'Portrait of Socrates',
  size: 'lg',
  shape: 'portrait',
  grayscale: true,
  credit:
    'Socrates, in The History of Philosophy of Thomas Stanley (1655), by an unknown engraver, public domain',
};
