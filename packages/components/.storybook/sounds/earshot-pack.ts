import { earshotPack } from '@storytype/sounds-earshot';

/*
 * The earshot sounds of `@storytype/sounds-earshot` (sounds created by Leon
 * Lin in earshot, MIT), as URLs this Storybook serves: its `files` folder is a
 * static folder, at `earshot/`.
 */
export const STORYBOOK_EARSHOT_PACK = earshotPack(file => `./earshot/${file}`);
