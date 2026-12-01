import { describe, expect, it } from 'vitest';
import { levelOfPreferences, preferencesForLevel, SOUND_LEVELS } from './sound-levels';

describe('sound levels', () => {
  it('each level means a volume; off mutes and keeps the volume for later', () => {
    const current = { muted: false, volume: 0.42 };
    expect(preferencesForLevel('high', current)).toEqual({ muted: false, volume: 1 });
    expect(preferencesForLevel('low', current)).toEqual({ muted: false, volume: 0.3 });
    expect(preferencesForLevel('off', current)).toEqual({ muted: true, volume: 0.42 });
  });

  it('the preferences read as the closest level, and as off when muted or at zero', () => {
    expect(levelOfPreferences({ muted: false, volume: 0.9 })).toBe('high');
    expect(levelOfPreferences({ muted: false, volume: 0.5 })).toBe('medium');
    expect(levelOfPreferences({ muted: false, volume: 0.2 })).toBe('low');
    expect(levelOfPreferences({ muted: true, volume: 1 })).toBe('off');
    expect(levelOfPreferences({ muted: false, volume: 0 })).toBe('off');
  });

  it('going to a level and reading it back gives the same level', () => {
    for (const level of SOUND_LEVELS) {
      expect(levelOfPreferences(preferencesForLevel(level, { muted: false, volume: 0.6 }))).toBe(
        level
      );
    }
  });
});
