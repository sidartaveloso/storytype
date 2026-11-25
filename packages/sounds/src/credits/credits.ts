import type { SoundCredit } from '../sound-layer/sound-layer.types';
import type { CreditedSound } from './credits.types';

/**
 * The credits of the sounds among `ids` that came from someone else's work,
 * one per work (by its URL), in the order they first appear: for a screen
 * that credits only what it plays. Give it the catalogues the sounds come
 * from, such as `EARSHOT_SOUNDS` of `@storytype/sounds-earshot`; sounds no
 * catalogue credits (the synthesised ones, your own) add nothing. Pass the
 * sound ids of your map: `creditsFor(map.definitions.flatMap(d => d.sounds), EARSHOT_SOUNDS)`.
 */
export function creditsFor(
  ids: Iterable<string>,
  ...catalogues: readonly (readonly CreditedSound[])[]
): readonly SoundCredit[] {
  const known = new Map<string, readonly SoundCredit[]>();
  for (const catalogue of catalogues) {
    for (const sound of catalogue) known.set(sound.id, sound.credits);
  }
  const credits = new Map<string, SoundCredit>();
  for (const id of ids) {
    for (const credit of known.get(id) ?? []) {
      if (!credits.has(credit.url)) credits.set(credit.url, credit);
    }
  }
  return [...credits.values()];
}
