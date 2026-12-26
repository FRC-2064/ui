import { createSubscriber } from 'svelte/reactivity';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface ThemeOptions {
  /** localStorage key. Give each app its own so two on one origin cannot collide. */
  key: string;
}

const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

/**
 * Theme preference, persisted to localStorage and mirrored onto
 * `<html data-theme>`. 'system' clears the attribute so the
 * prefers-color-scheme block in ui.css takes over.
 *
 * The environment check is `typeof document`, not SvelteKit's `browser`: this
 * has to run inside an Astro island too, where `$app/environment` does not
 * exist.
 */
class ThemeStore {
  preference = $state<ThemePreference>('system');
  #key: string;
  #media: MediaQueryList | null = null;
  #systemDark: boolean | null = null;
  #subscribeSystem: () => void;

  constructor(options: ThemeOptions) {
    this.#key = options.key;
    this.#subscribeSystem = createSubscriber((update) => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
      const media = window.matchMedia(DARK_SCHEME_QUERY);
      this.#media = media;
      const onChange = (event: MediaQueryListEvent) => {
        this.#systemDark = typeof event.matches === 'boolean' ? event.matches : media.matches;
        update();
      };
      const cleanup = () => {
        this.#media = null;
        this.#systemDark = null;
      };
      if (typeof media.addEventListener === 'function') {
        media.addEventListener('change', onChange);
        return () => {
          media.removeEventListener('change', onChange);
          cleanup();
        };
      }
      if (typeof media.addListener === 'function') {
        media.addListener(onChange);
        return () => {
          media.removeListener(onChange);
          cleanup();
        };
      }
      return cleanup;
    });

    if (typeof document === 'undefined') return;
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(this.#key);
    } catch {
      // Private mode, or storage disabled. System is a fine answer.
    }
    if (stored === 'light' || stored === 'dark') this.preference = stored;
  }

  /** The theme actually being rendered, resolving 'system' against the OS. */
  get resolved(): 'light' | 'dark' {
    if (this.preference !== 'system') return this.preference;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light';
    this.#subscribeSystem();
    const isDark =
      this.#systemDark ?? (this.#media ?? window.matchMedia(DARK_SCHEME_QUERY)).matches;
    return isDark ? 'dark' : 'light';
  }

  set(preference: ThemePreference) {
    this.preference = preference;
    if (typeof document === 'undefined') return;

    try {
      if (preference === 'system') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.removeItem(this.#key);
      } else {
        document.documentElement.setAttribute('data-theme', preference);
        localStorage.setItem(this.#key, preference);
      }
    } catch {
      // The attribute is what the user sees; storage failing is survivable.
    }
  }

  toggle() {
    this.set(this.resolved === 'dark' ? 'light' : 'dark');
  }
}

export type { ThemeStore };

export function createTheme(options: ThemeOptions): ThemeStore {
  return new ThemeStore(options);
}
