import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toasts } from './toasts.svelte';

beforeEach(() => {
  vi.useFakeTimers();
  toasts.dismiss();
});
afterEach(() => vi.useRealTimers());

describe('toasts', () => {
  it('shows what it is given, defaulting to success', () => {
    toasts.show('Saved');
    expect(toasts.current).toEqual({ text: 'Saved', type: 'success' });
  });

  it('clears itself after four seconds', () => {
    toasts.show('Saved');
    vi.advanceTimersByTime(3999);
    expect(toasts.current).not.toBe(null);
    vi.advanceTimersByTime(1);
    expect(toasts.current).toBe(null);
  });

  it('does not let an earlier toast cut a later one short', () => {
    // The bug this replaces: Cacao matched on text to decide whether to clear,
    // so showing the same message twice let the first timer dismiss the second
    // early. Two identical messages in a row is exactly what a retry looks like.
    toasts.show('Saved');
    vi.advanceTimersByTime(3000);
    toasts.show('Saved');
    vi.advanceTimersByTime(1000);
    expect(toasts.current).not.toBe(null);
    vi.advanceTimersByTime(3000);
    expect(toasts.current).toBe(null);
  });

  it('dismisses on demand', () => {
    toasts.show('Saved');
    toasts.dismiss();
    expect(toasts.current).toBe(null);
  });
});
