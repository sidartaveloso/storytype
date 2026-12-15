import { describe, expect, it } from 'vitest';
import { createMemoryTourStorage } from './GuidedTour.mock';
import {
  dropHeldGuidedTour,
  guidedTourStorageKey,
  HELD_GUIDED_TOUR_TTL,
  holdGuidedTour,
  readGuidedTourMemory,
  rememberGuidedTour,
  takeHeldGuidedTour,
} from './guided-tour-memory';

describe('guided tour memory', () => {
  it('keeps one key per tour', () => {
    const storage = createMemoryTourStorage();
    rememberGuidedTour(storage, 'manager', 'completed');
    rememberGuidedTour(storage, 'reviewer', 'skipped');
    expect(storage.keys()).toEqual([
      guidedTourStorageKey('manager'),
      guidedTourStorageKey('reviewer'),
    ]);
    expect(readGuidedTourMemory(storage, 'manager')).toEqual({ seen: true, outcome: 'completed' });
    expect(readGuidedTourMemory(storage, 'reviewer')).toEqual({ seen: true, outcome: 'skipped' });
  });

  it('reads a tour it does not know, or a value it did not write, as not seen', () => {
    const storage = createMemoryTourStorage();
    storage.setItem(guidedTourStorageKey('broken'), '{not json');
    expect(readGuidedTourMemory(storage, 'unknown')).toEqual({ seen: false });
    expect(readGuidedTourMemory(storage, 'broken')).toEqual({ seen: false });
    expect(readGuidedTourMemory(null, 'any')).toEqual({ seen: false });
  });

  it('survives a storage that refuses to write', () => {
    const refusing = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
    };
    expect(() => rememberGuidedTour(refusing, 'manager', 'completed')).not.toThrow();
  });

  it('hands a held tour over once, and only to its screen', () => {
    holdGuidedTour('held', { screen: 'settings', step: 2, heldAt: 1_000 });
    expect(takeHeldGuidedTour('held', 'documents', 1_500)).toBeUndefined();
    expect(takeHeldGuidedTour('held', 'settings', 1_500)?.step).toBe(2);
    expect(takeHeldGuidedTour('held', 'settings', 1_500)).toBeUndefined();
  });

  it('drops a held tour whose screen took too long', () => {
    holdGuidedTour('stale', { screen: 'settings', step: 1, heldAt: 0 });
    expect(takeHeldGuidedTour('stale', 'settings', HELD_GUIDED_TOUR_TTL + 1)).toBeUndefined();
    holdGuidedTour('dropped', { screen: 'settings', step: 1, heldAt: 0 });
    dropHeldGuidedTour('dropped');
    expect(takeHeldGuidedTour('dropped', 'settings', 1)).toBeUndefined();
  });
});
