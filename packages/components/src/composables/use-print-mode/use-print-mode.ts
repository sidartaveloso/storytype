import { computed, ref } from 'vue';
import type { PrintMode, UsePrintMode, UsePrintModeOptions } from './use-print-mode.types';

export const PRINT_MODE_STORAGE_KEY = 'storytype-print-mode';
/** Redefines the `--storytype-print-*` colours to greys — see `print-mode.css`. */
export const PRINT_MODE_BW_CLASS = 'storytype-print-bw';

// `localStorage` throws in some private modes and sandboxed frames: the mode
// still works, it is just not remembered.
function readSavedMode(storageKey: string): PrintMode {
  try {
    return localStorage.getItem(storageKey) === 'bw' ? 'bw' : 'color';
  } catch {
    return 'color';
  }
}

function saveMode(storageKey: string, mode: PrintMode): void {
  try {
    localStorage.setItem(storageKey, mode);
  } catch {
    return;
  }
}

/**
 * Colour or black and white, remembered per browser, and the print button.
 * The mode is a class on the printed element; what turns grey is whatever
 * draws with the `--storytype-print-ink`, `-ink-2` and `-muted` variables.
 */
export function usePrintMode({
  storageKey = PRINT_MODE_STORAGE_KEY,
}: UsePrintModeOptions = {}): UsePrintMode {
  const mode = ref<PrintMode>(readSavedMode(storageKey));
  const isBlackAndWhite = computed(() => mode.value === 'bw');

  return {
    get printMode() {
      return mode.value;
    },
    get isBlackAndWhite() {
      return isBlackAndWhite.value;
    },
    get printModeClass() {
      return isBlackAndWhite.value ? PRINT_MODE_BW_CLASS : '';
    },
    setPrintMode(next: PrintMode) {
      mode.value = next;
      saveMode(storageKey, next);
    },
    print() {
      window.print();
    },
  };
}
