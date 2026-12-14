/**
 * A shortcut written as it reads: "Control+Space", "Alt+F7",
 * "Control+Shift+z". The modifiers come in this order: Control, Alt, Shift,
 * Meta. A letter is always written in lower case.
 */
export type KeyboardShortcut = string;

/** What a keyboard event says about the key, and nothing else. */
export interface PressedKey {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
  readonly metaKey: boolean;
}

/** How each part of a shortcut is shown: `{ Control: 'Ctrl' }`. */
export type ShortcutKeyNames = Readonly<Record<string, string>>;
