import { earshotPack } from '@storytype/sounds';

/*
 * The earshot clips of `@storytype/sounds` (sounds created by Leon Lin in
 * earshot, MIT), as URLs this Storybook serves: Vite hands over each file.
 */
const urls = import.meta.glob<string>('../../../sounds/files/earshot/*.mp3', {
  query: '?url',
  import: 'default',
  eager: true,
});

export const STORYBOOK_EARSHOT_PACK = earshotPack(
  file => urls[`../../../sounds/files/earshot/${file}`] ?? ''
);
