import { describe, it, expect } from 'vitest';
import { normalizeGaId, buildGaInitScript } from './analytics';

// Regression: the production NEXT_PUBLIC_GA_ID env var carried a trailing
// newline. It was interpolated raw into the inline gtag init script, which put
// a line break inside a string literal -> SyntaxError -> gtag('config') never
// ran and GA4 received no data from 2026-05-22 onward.

describe('normalizeGaId()', () => {
  it('returns a clean measurement ID unchanged', () => {
    expect(normalizeGaId('G-VZ1ETC6GVB')).toBe('G-VZ1ETC6GVB');
  });

  it('strips a trailing newline and surrounding whitespace', () => {
    expect(normalizeGaId('G-VZ1ETC6GVB\n')).toBe('G-VZ1ETC6GVB');
    expect(normalizeGaId('  G-VZ1ETC6GVB\r\n')).toBe('G-VZ1ETC6GVB');
  });

  it('returns null when unset, empty, or not a GA4 measurement ID', () => {
    expect(normalizeGaId(undefined)).toBeNull();
    expect(normalizeGaId('')).toBeNull();
    expect(normalizeGaId('\n')).toBeNull();
    expect(normalizeGaId('UA-12345-1')).toBeNull();
    expect(normalizeGaId("G-ABC');alert(1);//")).toBeNull();
  });
});

describe('buildGaInitScript()', () => {
  it('produces JavaScript that parses and configures the given ID', () => {
    const script = buildGaInitScript('G-VZ1ETC6GVB');
    expect(() => new Function(script)).not.toThrow();
    expect(script).toContain(`gtag('config', "G-VZ1ETC6GVB"`);
    expect(script).toContain("analytics_storage: 'granted'");
  });
});
