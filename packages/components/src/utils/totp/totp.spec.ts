import { describe, expect, it } from 'vitest';
import {
  base32Decode,
  base32Encode,
  hotp,
  otpauthUri,
  readTotp,
  sha1,
  totp,
  verifyTotp,
} from './totp';

const ascii = (text: string) => new TextEncoder().encode(text);
const hex = (bytes: Uint8Array) => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');

/** The secret of the published vectors (RFC 4226 and RFC 6238), defined there in ASCII. */
const RFC_SECRET = base32Encode(ascii('12345678901234567890'));

describe('sha1', () => {
  it('matches the published digests', () => {
    expect(hex(sha1(ascii('')))).toBe('da39a3ee5e6b4b0d3255bfef95601890afd80709');
    expect(hex(sha1(ascii('abc')))).toBe('a9993e364706816aba3e25717850c26c9cd0d89d');
    expect(hex(sha1(ascii('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')))).toBe(
      '84983e441c3bd26ebaae4aa1f95129e5e54670f1'
    );
  });
});

describe('base32', () => {
  it('decodes the secret of the published vectors, as RFC 4648 writes it', () => {
    expect(RFC_SECRET).toHaveLength(32);
    expect(RFC_SECRET.slice(0, 8)).toBe('GEZDGNBV');
    expect(new TextDecoder().decode(base32Decode(RFC_SECRET))).toBe('12345678901234567890');
  });

  it('accepts spaces, lower case and padding, as people type it', () => {
    expect(base32Decode('gezd gnbv gy3t qojq gezd gnbv gy3t qojq==')).toEqual(
      base32Decode(RFC_SECRET)
    );
  });

  it('round-trips', () => {
    expect(base32Encode(base32Decode(RFC_SECRET))).toBe(RFC_SECRET);
  });

  it('refuses what is not Base32', () => {
    expect(() => base32Decode('ABC1')).toThrow('"1"');
  });
});

describe('hotp (RFC 4226, appendix D)', () => {
  it('gives the ten published codes', () => {
    expect(Array.from({ length: 10 }, (_, counter) => hotp(RFC_SECRET, counter))).toEqual([
      '755224',
      '287082',
      '359152',
      '969429',
      '338314',
      '254676',
      '287922',
      '162583',
      '399871',
      '520489',
    ]);
  });
});

describe('totp (RFC 6238, appendix B, SHA-1)', () => {
  const vectors: [number, string][] = [
    [59, '94287082'],
    [1111111109, '07081804'],
    [1111111111, '14050471'],
    [1234567890, '89005924'],
    [2000000000, '69279037'],
    [20000000000, '65353130'],
  ];
  it.each(vectors)('at %i s the eight-digit code is %s', (seconds, code) => {
    expect(totp(RFC_SECRET, seconds * 1000, { digits: 8 })).toBe(code);
  });

  it('six digits are the last six of the eight', () => {
    expect(totp(RFC_SECRET, 59_000)).toBe('287082');
  });
});

describe('the limit of the period', () => {
  const lastInstant = 59_999;
  const nextPeriod = 60_000;

  it('the last instant still shows the code of the period, with 1 s left', () => {
    const reading = readTotp(RFC_SECRET, lastInstant);
    expect(reading.code).toBe(totp(RFC_SECRET, 30_000));
    expect(reading.secondsLeft).toBe(1);
    expect(reading.progress).toBeLessThan(1);
  });

  it('the first instant of the next period changes the code and starts the count again', () => {
    const reading = readTotp(RFC_SECRET, nextPeriod);
    expect(reading.code).not.toBe(totp(RFC_SECRET, lastInstant));
    expect(reading.secondsLeft).toBe(30);
    expect(reading.progress).toBe(0);
  });

  it('one second later the count goes on: 29 s left', () => {
    expect(readTotp(RFC_SECRET, nextPeriod + 1000).secondsLeft).toBe(29);
  });
});

describe('verifyTotp', () => {
  const now = 1_234_567_890_000;
  const current = totp(RFC_SECRET, now);
  const previous = totp(RFC_SECRET, now - 30_000);

  it('the code on screen passes', () => {
    expect(verifyTotp(RFC_SECRET, current, now)).toEqual({ ok: true, drift: 0 });
  });

  it('spaces typed in the middle do not matter', () => {
    expect(verifyTotp(RFC_SECRET, `${current.slice(0, 3)} ${current.slice(3)}`, now).ok).toBe(true);
  });

  it('the code of the period before is refused as expired', () => {
    expect(verifyTotp(RFC_SECRET, previous, now)).toEqual({ ok: false, reason: 'expired' });
  });

  it('with a window of one period, the code before still passes', () => {
    expect(verifyTotp(RFC_SECRET, previous, now, { window: 1 })).toEqual({ ok: true, drift: -1 });
  });

  it('a code that never was is wrong', () => {
    const wrong = current === '000000' ? '111111' : '000000';
    expect(verifyTotp(RFC_SECRET, wrong, now)).toEqual({ ok: false, reason: 'wrong' });
  });

  it('anything but six digits is malformed', () => {
    expect(verifyTotp(RFC_SECRET, '12345', now)).toEqual({ ok: false, reason: 'malformed' });
    expect(verifyTotp(RFC_SECRET, '12a456', now)).toEqual({ ok: false, reason: 'malformed' });
  });
});

describe('otpauthUri', () => {
  it('carries the secret, the account and the issuer', () => {
    expect(otpauthUri({ secret: 'jbsw y3dp', account: 'tales@example.com', issuer: 'Acme' })).toBe(
      'otpauth://totp/Acme%3Atales%40example.com?secret=JBSWY3DP&issuer=Acme'
    );
  });
});
