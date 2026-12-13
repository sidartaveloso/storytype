import type { TotpOptions, TotpReading, TotpVerdict, TotpVerifyOptions } from './totp.types';

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

/**
 * Decodes a Base32 secret (RFC 4648), the form authenticator apps receive it
 * in. Spaces, hyphens, padding and lower case are accepted.
 */
export function base32Decode(secret: string): Uint8Array {
  const clean = secret.toUpperCase().replace(/[\s=-]/g, '');
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const char of clean) {
    const value = BASE32.indexOf(char);
    if (value < 0) throw new Error(`Not a Base32 character: "${char}"`);
    buffer = (buffer << 5) | value;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >>> bits) & 0xff);
    }
  }
  return Uint8Array.from(bytes);
}

/** Encodes bytes in Base32, without padding: the form a setup screen shows. */
export function base32Encode(bytes: Uint8Array): string {
  let out = '';
  let buffer = 0;
  let bits = 0;
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += BASE32[(buffer >>> bits) & 31];
    }
  }
  if (bits > 0) out += BASE32[(buffer << (5 - bits)) & 31];
  return out;
}

const rotl = (x: number, n: number) => ((x << n) | (x >>> (32 - n))) >>> 0;

/** SHA-1 (FIPS 180-4), synchronous: enough for a 20-byte HMAC per period. */
export function sha1(message: Uint8Array): Uint8Array {
  const length = message.length;
  const padded = new Uint8Array((((length + 8) >> 6) + 1) * 64);
  padded.set(message);
  padded[length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor((length * 8) / 2 ** 32));
  view.setUint32(padded.length - 4, (length * 8) >>> 0);

  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;
  let h4 = 0xc3d2e1f0;
  const w = new Uint32Array(80);
  for (let block = 0; block < padded.length; block += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(block + i * 4);
    for (let i = 16; i < 80; i++)
      w[i] = rotl(
        (w[i - 3] as number) ^ (w[i - 8] as number) ^ (w[i - 14] as number) ^ (w[i - 16] as number),
        1
      );
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    for (let i = 0; i < 80; i++) {
      let f: number;
      let k: number;
      if (i < 20) {
        f = (b & c) | (~b & d);
        k = 0x5a827999;
      } else if (i < 40) {
        f = b ^ c ^ d;
        k = 0x6ed9eba1;
      } else if (i < 60) {
        f = (b & c) | (b & d) | (c & d);
        k = 0x8f1bbcdc;
      } else {
        f = b ^ c ^ d;
        k = 0xca62c1d6;
      }
      const t = (rotl(a, 5) + f + e + k + (w[i] as number)) >>> 0;
      e = d;
      d = c;
      c = rotl(b, 30);
      b = a;
      a = t;
    }
    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
  }
  const out = new Uint8Array(20);
  const outView = new DataView(out.buffer);
  for (const [i, h] of [h0, h1, h2, h3, h4].entries()) outView.setUint32(i * 4, h);
  return out;
}

/** HMAC-SHA-1 (RFC 2104). */
export function hmacSha1(key: Uint8Array, message: Uint8Array): Uint8Array {
  const block = 64;
  const shortKey = key.length > block ? sha1(key) : key;
  const inner = new Uint8Array(block + message.length);
  const outer = new Uint8Array(block + 20);
  for (let i = 0; i < block; i++) {
    const byte = shortKey[i] ?? 0;
    inner[i] = byte ^ 0x36;
    outer[i] = byte ^ 0x5c;
  }
  inner.set(message, block);
  outer.set(sha1(inner), block);
  return sha1(outer);
}

const secretBytes = (secret: string | Uint8Array) =>
  typeof secret === 'string' ? base32Decode(secret) : secret;

/** HOTP (RFC 4226): the code of a counter. */
export function hotp(secret: string | Uint8Array, counter: number, digits = 6): string {
  const message = new Uint8Array(8);
  const view = new DataView(message.buffer);
  view.setUint32(0, Math.floor(counter / 2 ** 32));
  view.setUint32(4, counter >>> 0);
  const mac = hmacSha1(secretBytes(secret), message);
  const offset = (mac[19] as number) & 0x0f;
  const binary =
    (((mac[offset] as number) & 0x7f) << 24) |
    ((mac[offset + 1] as number) << 16) |
    ((mac[offset + 2] as number) << 8) |
    (mac[offset + 3] as number);
  return String(binary % 10 ** digits).padStart(digits, '0');
}

/** The period index of a moment, in milliseconds since 1970. */
export function totpCounter(timeMs: number, options: TotpOptions = {}): number {
  const { period = 30, epoch = 0 } = options;
  return Math.floor((Math.floor(timeMs / 1000) - epoch) / period);
}

/** TOTP (RFC 6238): the code on screen at a moment, in milliseconds since 1970. */
export function totp(
  secret: string | Uint8Array,
  timeMs: number,
  options: TotpOptions = {}
): string {
  return hotp(secret, totpCounter(timeMs, options), options.digits ?? 6);
}

/** The code and where it is in its period: what an authenticator draws. */
export function readTotp(
  secret: string | Uint8Array,
  timeMs: number,
  options: TotpOptions = {}
): TotpReading {
  const { period = 30, epoch = 0 } = options;
  const counter = totpCounter(timeMs, options);
  const elapsed = timeMs / 1000 - epoch - counter * period;
  return {
    code: hotp(secret, counter, options.digits ?? 6),
    counter,
    secondsLeft: period - Math.floor(elapsed),
    progress: Math.min(elapsed / period, 0.999999),
  };
}

/**
 * Checks a typed code the way a system would: the current code passes (and
 * those within `window`), one from the last few periods is refused as
 * expired, and anything else as wrong.
 */
export function verifyTotp(
  secret: string | Uint8Array,
  typed: string,
  timeMs: number,
  options: TotpVerifyOptions = {}
): TotpVerdict {
  const digits = options.digits ?? 6;
  const code = typed.replace(/\s/g, '');
  if (!new RegExp(`^\\d{${digits}}$`).test(code)) return { ok: false, reason: 'malformed' };
  const now = totpCounter(timeMs, options);
  const window = options.window ?? 0;
  for (let drift = -window; drift <= window; drift++)
    if (hotp(secret, now + drift, digits) === code) return { ok: true, drift: drift || 0 };
  const lookback = options.expiredLookback ?? 2;
  for (let back = window + 1; back <= window + lookback; back++)
    if (hotp(secret, now - back, digits) === code) return { ok: false, reason: 'expired' };
  return { ok: false, reason: 'wrong' };
}

/** The `otpauth://` link a setup QR code carries (Key Uri Format). */
export function otpauthUri(input: {
  secret: string;
  account: string;
  issuer?: string;
  options?: TotpOptions;
}): string {
  const { secret, account, issuer, options = {} } = input;
  const label = encodeURIComponent(issuer ? `${issuer}:${account}` : account);
  const params = new URLSearchParams({ secret: secret.replace(/[\s=]/g, '').toUpperCase() });
  if (issuer) params.set('issuer', issuer);
  if (options.digits && options.digits !== 6) params.set('digits', String(options.digits));
  if (options.period && options.period !== 30) params.set('period', String(options.period));
  return `otpauth://totp/${label}?${params.toString()}`;
}
