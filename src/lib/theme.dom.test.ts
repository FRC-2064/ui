import { beforeEach, describe, expect, it } from 'vitest';
import { createTheme } from './theme.svelte';

const KEY = 'test_theme';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('createTheme', () => {
  it('starts on system with nothing stamped on the document', () => {
    const theme = createTheme({ key: KEY });
    expect(theme.preference).toBe('system');
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('reads an explicit preference back out of storage', () => {
    localStorage.setItem(KEY, 'dark');
    expect(createTheme({ key: KEY }).preference).toBe('dark');
  });

  it('ignores a stored value that is not a real preference', () => {
    // 'system' is never stored -- it is the absence of a value -- so a stored
    // 'system' is as corrupt as any other junk.
    localStorage.setItem(KEY, 'system');
    expect(createTheme({ key: KEY }).preference).toBe('system');
    localStorage.setItem(KEY, 'chartreuse');
    expect(createTheme({ key: KEY }).preference).toBe('system');
  });

  it('stamps the document and stores the choice', () => {
    const theme = createTheme({ key: KEY });
    theme.set('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem(KEY)).toBe('dark');
  });

  it('clears both when going back to system', () => {
    const theme = createTheme({ key: KEY });
    theme.set('dark');
    theme.set('system');
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(localStorage.getItem(KEY)).toBe(null);
  });

  it('uses its own key, so two apps on one origin do not collide', () => {
    createTheme({ key: 'app_a' }).set('dark');
    expect(localStorage.getItem('app_a')).toBe('dark');
    expect(localStorage.getItem('app_b')).toBe(null);
  });

  it('toggles against the resolved theme, not the preference', () => {
    // On 'system' there is no preference to invert -- what the user sees is
    // what they expect the toggle to act on.
    const theme = createTheme({ key: KEY });
    theme.toggle();
    expect(theme.preference).toBe(theme.resolved === 'dark' ? 'dark' : 'light');
    expect(['light', 'dark']).toContain(theme.preference);
  });
});
