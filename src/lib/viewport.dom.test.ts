import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMediaQuery, MOBILE_QUERY } from './viewport';

describe('viewport (DOM)', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('reads initial matchMedia state and tracks change events', () => {
    let matches = true;
    const listeners = new Set<() => void>();

    window.matchMedia = vi.fn((query: string) => ({
      get matches() {
        return matches;
      },
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: (_type: string, fn: EventListenerOrEventListenerObject) => {
        if (typeof fn === 'function') listeners.add(() => fn(new Event('change')));
      },
      removeEventListener: () => {},
      dispatchEvent: () => true
    })) as unknown as typeof window.matchMedia;

    const mq = createMediaQuery(MOBILE_QUERY, false);
    expect(mq.current).toBe(true);

    matches = false;
    for (const fire of listeners) fire();
    expect(mq.current).toBe(false);
  });
});
