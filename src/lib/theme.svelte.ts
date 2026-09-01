export type ThemePreference = 'system' | 'light' | 'dark';

export interface ThemeOptions {
  /** localStorage key. Give each app its own so two on one origin cannot collide. */
  key: string;
}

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

  constructor(options: ThemeOptions) {
    this.#key = options.key;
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
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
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
