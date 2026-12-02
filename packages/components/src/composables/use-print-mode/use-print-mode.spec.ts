import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PRINT_MODE_STORAGE_KEY, usePrintMode } from './use-print-mode';
import { PRINT_MODE_BW_CLASS } from './use-print-mode.types';

describe('usePrintMode', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('starts in colour when nothing was saved', () => {
    const mode = usePrintMode();
    expect(mode.printMode).toBe('color');
    expect(mode.isBlackAndWhite).toBe(false);
    expect(mode.printModeClass).toBe('');
  });

  it('uses Storytype names for the storage key and the class', () => {
    expect(PRINT_MODE_STORAGE_KEY).toBe('storytype-print-mode');
    expect(PRINT_MODE_BW_CLASS).toBe('storytype-print-bw');
  });

  it('reads the saved preference', () => {
    localStorage.setItem(PRINT_MODE_STORAGE_KEY, 'bw');
    const mode = usePrintMode();
    expect(mode.printMode).toBe('bw');
    expect(mode.printModeClass).toBe(PRINT_MODE_BW_CLASS);
  });

  it('treats an unknown saved value as colour', () => {
    localStorage.setItem(PRINT_MODE_STORAGE_KEY, 'sepia');
    expect(usePrintMode().printMode).toBe('color');
  });

  it('setPrintMode updates the state and saves it', () => {
    const mode = usePrintMode();
    mode.setPrintMode('bw');
    expect(mode.isBlackAndWhite).toBe(true);
    expect(localStorage.getItem(PRINT_MODE_STORAGE_KEY)).toBe('bw');
    mode.setPrintMode('color');
    expect(localStorage.getItem(PRINT_MODE_STORAGE_KEY)).toBe('color');
  });

  it('accepts its own storage key without touching the default one', () => {
    localStorage.setItem(PRINT_MODE_STORAGE_KEY, 'bw');
    const mode = usePrintMode({ storageKey: 'other-key' });
    expect(mode.printMode).toBe('color');
    mode.setPrintMode('bw');
    expect(localStorage.getItem('other-key')).toBe('bw');
  });

  it('survives a storage that throws (private mode)', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const mode = usePrintMode();
    expect(mode.printMode).toBe('color');
    expect(() => mode.setPrintMode('bw')).not.toThrow();
    expect(mode.isBlackAndWhite).toBe(true);
  });

  it('print() opens the browser print dialog', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    usePrintMode().print();
    expect(print).toHaveBeenCalledOnce();
  });
});
