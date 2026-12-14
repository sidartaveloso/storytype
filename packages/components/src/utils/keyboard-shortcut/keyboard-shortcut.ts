import type { KeyboardShortcut, PressedKey, ShortcutKeyNames } from './keyboard-shortcut.types';

const KEY_NAME: Readonly<Record<string, string>> = { ' ': 'Space', Spacebar: 'Space' };

/** The combination of a keyboard event, written the way shortcuts are. */
export function shortcutOf(pressed: PressedKey): KeyboardShortcut {
  const name =
    KEY_NAME[pressed.key] ?? (pressed.key.length === 1 ? pressed.key.toLowerCase() : pressed.key);
  return [
    pressed.ctrlKey ? 'Control' : null,
    pressed.altKey ? 'Alt' : null,
    pressed.shiftKey ? 'Shift' : null,
    pressed.metaKey ? 'Meta' : null,
    name,
  ]
    .filter(part => part !== null)
    .join('+');
}

/** Whether the pressed key is one of the shortcuts. */
export function matchesShortcut(
  pressed: PressedKey,
  shortcuts: readonly KeyboardShortcut[]
): boolean {
  return shortcuts.includes(shortcutOf(pressed));
}

/** How the parts of a shortcut are shown, in English. */
export const SHORTCUT_KEY_NAMES: ShortcutKeyNames = {
  Control: 'Ctrl',
  Meta: 'Cmd',
  Escape: 'Esc',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
};

/** The same in Brazilian Portuguese. */
export const SHORTCUT_KEY_NAMES_PT_BR: ShortcutKeyNames = {
  ...SHORTCUT_KEY_NAMES,
  Space: 'Espaço',
};

/** How the shortcut shows on screen: "Ctrl+Space". */
export function shortcutLabel(
  shortcut: KeyboardShortcut,
  names: ShortcutKeyNames = SHORTCUT_KEY_NAMES
): string {
  return shortcut
    .split('+')
    .map(part => names[part] ?? (part.length === 1 ? part.toUpperCase() : part))
    .join('+');
}
