import type { SoundPreferences } from '../sound-layer/sound-layer.types';
import type { SoundLevel } from './sound-levels.types';

/** The levels, loudest first, for a menu or a segmented control. */
export const SOUND_LEVELS: readonly SoundLevel[] = ['high', 'medium', 'low', 'off'];

/** The volume of each audible level. */
export const LEVEL_VOLUMES: Readonly<Record<Exclude<SoundLevel, 'off'>, number>> = {
  high: 1,
  medium: 0.6,
  low: 0.3,
};

/** The preferences a level means. `off` mutes and keeps the volume for later. */
export function preferencesForLevel(
  level: SoundLevel,
  current: SoundPreferences
): SoundPreferences {
  return level === 'off'
    ? { ...current, muted: true }
    : { muted: false, volume: LEVEL_VOLUMES[level] };
}

/** The level the preferences are closest to. */
export function levelOfPreferences(preferences: SoundPreferences): SoundLevel {
  if (preferences.muted || preferences.volume === 0) return 'off';
  const levels = Object.entries(LEVEL_VOLUMES) as [Exclude<SoundLevel, 'off'>, number][];
  return levels.reduce((closest, candidate) =>
    Math.abs(candidate[1] - preferences.volume) < Math.abs(closest[1] - preferences.volume)
      ? candidate
      : closest
  )[0];
}
