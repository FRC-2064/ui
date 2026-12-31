import { describe, expect, it } from 'vitest';
import {
  COARSE_POINTER_QUERY,
  MOBILE_BREAKPOINT,
  MOBILE_QUERY,
  NARROW_PHONE_QUERY,
  coarsePointer,
  createMediaQuery,
  narrowPhone,
  phone
} from './viewport';

describe('viewport (SSR / Node)', () => {
  it('exposes standard mobile breakpoints and media queries', () => {
    expect(MOBILE_BREAKPOINT).toBe(768);
    expect(MOBILE_QUERY).toBe('(max-width: 767.98px)');
    expect(NARROW_PHONE_QUERY).toBe('(max-width: 399.98px)');
    expect(COARSE_POINTER_QUERY).toBe('(pointer: coarse)');
  });

  it('safely falls back when window.matchMedia is unavailable', () => {
    expect(phone.current).toBe(false);
    expect(narrowPhone.current).toBe(false);
    expect(coarsePointer.current).toBe(false);

    const alwaysTrue = createMediaQuery('(max-width: 600px)', true);
    expect(alwaysTrue.current).toBe(true);
  });
});
