import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import { createTheme } from './theme.svelte';
import ThemeToggle from './components/ThemeToggle.svelte';

const KEY = 'test_theme';
const originalMatchMedia = window.matchMedia;
const mounted: Array<{ instance: Record<string, unknown>; target: HTMLElement }> = [];

function mockColorScheme(initialDark = false) {
  let matches = initialDark;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const mql = {
    get matches() {
      return matches;
    },
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addEventListener(type: string, listener: EventListenerOrEventListenerObject | null) {
      if (type === 'change' && typeof listener === 'function') {
        listeners.add(listener as (event: MediaQueryListEvent) => void);
      }
    },
    removeEventListener(type: string, listener: EventListenerOrEventListenerObject | null) {
      if (type === 'change' && typeof listener === 'function') {
        listeners.delete(listener as (event: MediaQueryListEvent) => void);
      }
    },
    addListener(listener: ((event: MediaQueryListEvent) => void) | null) {
      if (listener) listeners.add(listener);
    },
    removeListener(listener: ((event: MediaQueryListEvent) => void) | null) {
      if (listener) listeners.delete(listener);
    },
    dispatchEvent: () => false
  } as unknown as MediaQueryList;

  window.matchMedia = () => mql;

  return {
    get listenerCount() {
      return listeners.size;
    },
    setDark(dark: boolean) {
      matches = dark;
      const event = { matches: dark, media: mql.media } as MediaQueryListEvent;
      for (const listener of [...listeners]) {
        listener(event);
      }
    }
  };
}

function renderToggle(theme: ReturnType<typeof createTheme>) {
  const target = document.createElement('div');
  document.body.append(target);
  const instance = mount(ThemeToggle, { target, props: { theme } });
  flushSync();
  mounted.push({ instance, target });
  return {
    target,
    instance,
    button: () => target.querySelector<HTMLButtonElement>('button.icon-btn')!
  };
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

afterEach(() => {
  while (mounted.length > 0) {
    const entry = mounted.pop()!;
    unmount(entry.instance);
    entry.target.remove();
  }
  window.matchMedia = originalMatchMedia;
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

  it('updates resolved theme and ThemeToggle reactively on OS color-scheme changes when on system', async () => {
    const scheme = mockColorScheme(false);
    const theme = createTheme({ key: KEY });
    const { target, button } = renderToggle(theme);

    expect(theme.preference).toBe('system');
    expect(theme.resolved).toBe('light');
    expect(button().title).toBe('Switch to dark theme');
    expect(target.querySelector('svg.lucide-moon')).not.toBeNull();
    expect(target.querySelector('svg.lucide-sun')).toBeNull();

    scheme.setDark(true);
    flushSync();

    expect(theme.resolved).toBe('dark');
    expect(button().title).toBe('Switch to light theme');
    expect(target.querySelector('svg.lucide-sun')).not.toBeNull();
    expect(target.querySelector('svg.lucide-moon')).toBeNull();

    scheme.setDark(false);
    flushSync();

    expect(theme.resolved).toBe('light');
    expect(button().title).toBe('Switch to dark theme');
    expect(target.querySelector('svg.lucide-moon')).not.toBeNull();
    expect(target.querySelector('svg.lucide-sun')).toBeNull();

    // Clicking the toggle after an OS transition acts on the updated resolved theme.
    scheme.setDark(true);
    flushSync();
    button().click();
    flushSync();
    await Promise.resolve();

    expect(theme.preference).toBe('light');
    expect(theme.resolved).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(button().title).toBe('Switch to dark theme');
    expect(scheme.listenerCount).toBe(0);
  });

  it('ignores OS color-scheme changes when preference is explicitly light or dark', () => {
    const scheme = mockColorScheme(false);
    const theme = createTheme({ key: KEY });
    theme.set('light');
    const { target, button } = renderToggle(theme);

    expect(theme.resolved).toBe('light');
    expect(button().title).toBe('Switch to dark theme');

    scheme.setDark(true);
    flushSync();

    expect(theme.preference).toBe('light');
    expect(theme.resolved).toBe('light');
    expect(button().title).toBe('Switch to dark theme');
    expect(target.querySelector('svg.lucide-moon')).not.toBeNull();

    theme.set('dark');
    flushSync();
    expect(theme.resolved).toBe('dark');
    expect(button().title).toBe('Switch to light theme');
    expect(target.querySelector('svg.lucide-sun')).not.toBeNull();

    scheme.setDark(false);
    flushSync();

    expect(theme.preference).toBe('dark');
    expect(theme.resolved).toBe('dark');
    expect(button().title).toBe('Switch to light theme');
    expect(target.querySelector('svg.lucide-sun')).not.toBeNull();
  });

  it('resumes reacting to OS changes after returning to system and cleans up listeners on unmount', async () => {
    const scheme = mockColorScheme(true);
    const theme = createTheme({ key: KEY });
    theme.set('dark');
    const { target, instance, button } = renderToggle(theme);

    scheme.setDark(false);
    flushSync();
    expect(theme.resolved).toBe('dark');

    theme.set('system');
    flushSync();
    expect(theme.resolved).toBe('light');
    expect(button().title).toBe('Switch to dark theme');
    expect(scheme.listenerCount).toBe(1);

    scheme.setDark(true);
    flushSync();
    expect(theme.resolved).toBe('dark');
    expect(button().title).toBe('Switch to light theme');

    unmount(instance);
    mounted.pop();
    target.remove();
    await Promise.resolve();
    expect(scheme.listenerCount).toBe(0);
  });
});
