import { describe, expect, it } from 'vitest';
import {
  matchesShortcut,
  SHORTCUT_KEY_NAMES_PT_BR,
  shortcutLabel,
  shortcutOf,
} from './keyboard-shortcut';
import type { PressedKey } from './keyboard-shortcut.types';

const key = (name: string, modifiers: Partial<PressedKey> = {}): PressedKey => ({
  key: name,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  metaKey: false,
  ...modifiers,
});

describe('shortcutOf', () => {
  it('writes the modifiers in a fixed order and the letter in lower case', () => {
    expect(shortcutOf(key('Z', { shiftKey: true, ctrlKey: true }))).toBe('Control+Shift+z');
    expect(shortcutOf(key('z', { metaKey: true, shiftKey: true }))).toBe('Shift+Meta+z');
  });

  it('names the space bar and keeps the named keys as they are', () => {
    expect(shortcutOf(key(' ', { ctrlKey: true }))).toBe('Control+Space');
    expect(shortcutOf(key('F7', { altKey: true }))).toBe('Alt+F7');
    expect(shortcutOf(key('Escape'))).toBe('Escape');
  });
});

describe('matchesShortcut', () => {
  it('is true for any of the shortcuts given', () => {
    const open = ['Control+Space', 'Control+.'];
    expect(matchesShortcut(key('.', { ctrlKey: true }), open)).toBe(true);
    expect(matchesShortcut(key(' ', { ctrlKey: true }), open)).toBe(true);
    expect(matchesShortcut(key(' '), open)).toBe(false);
  });
});

describe('shortcutLabel', () => {
  it('shows the shortcut as people read it', () => {
    expect(shortcutLabel('Control+Space')).toBe('Ctrl+Space');
    expect(shortcutLabel('Control+Shift+z')).toBe('Ctrl+Shift+Z');
    expect(shortcutLabel('Escape')).toBe('Esc');
  });

  it('takes other names for the keys', () => {
    expect(shortcutLabel('Control+Space', SHORTCUT_KEY_NAMES_PT_BR)).toBe('Ctrl+Espaço');
  });
});
