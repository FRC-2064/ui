import { describe, expect, it } from 'vitest';
import { isActive } from './nav';

describe('isActive', () => {
  it('matches the exact path', () => {
    expect(isActive('/grants', '/grants')).toBe(true);
    expect(isActive('/grants', '/money')).toBe(false);
  });

  it('ignores a trailing slash on either side', () => {
    // SvelteKit and Astro disagree about trailing slashes, and the same nav
    // has to light up correctly under both.
    expect(isActive('/grants/', '/grants')).toBe(true);
    expect(isActive('/grants', '/grants/')).toBe(true);
  });

  it('treats the root as a real destination', () => {
    expect(isActive('/', '/')).toBe(true);
    expect(isActive('', '/')).toBe(true);
  });

  it('does not match a prefix', () => {
    // Every destination is a flat top-level route; a sub-path is a different
    // page, not a deeper view of this one.
    expect(isActive('/grants/42', '/grants')).toBe(false);
  });
});
