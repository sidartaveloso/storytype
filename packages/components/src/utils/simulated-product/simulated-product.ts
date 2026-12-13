import type { SimulatedBrand } from './simulated-product.types';

/** The CSS custom properties of a brand, for the root of a simulator. */
export function brandStyle(
  brand: SimulatedBrand | undefined,
  fallback: Required<Pick<SimulatedBrand, 'color'>>
): Record<string, string> {
  return {
    '--storytype-sim-accent': brand?.color ?? fallback.color,
    '--storytype-sim-on-accent': brand?.onColor ?? '#ffffff',
  };
}

/** Whether a brand icon is a picture (a URL or a data URI) rather than text. */
export function isIconImage(icon: string | undefined): boolean {
  return !!icon && /^(https?:|data:|\/|\.\.?\/)/.test(icon);
}

/** A moment as the phone writes it: hours and minutes, in the given language. */
export function phoneTime(timeMs: number, locale = 'en-US', timeZone?: string): string {
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone }).format(
    timeMs
  );
}

/**
 * Splits a text into plain parts and one-time codes (four to eight digits, on
 * their own), so a message can show the code the way phones do: bold, easy to
 * copy.
 */
export function splitCodes(text: string): { text: string; code: boolean }[] {
  const parts: { text: string; code: boolean }[] = [];
  const pattern = /(?<![\d.,/:-])\d{4,8}(?!\d|[.,/:-]\d)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const at = match.index ?? 0;
    if (at > last) parts.push({ text: text.slice(last, at), code: false });
    parts.push({ text: match[0], code: true });
    last = at + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), code: false });
  return parts;
}

/** Groups a code for reading: "123456" becomes "123 456". */
export function groupCode(code: string): string {
  if (code.length === 6) return `${code.slice(0, 3)} ${code.slice(3)}`;
  if (code.length === 8) return `${code.slice(0, 4)} ${code.slice(4)}`;
  return code;
}
