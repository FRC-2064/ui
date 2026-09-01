/**
 * Setup for the `dom` vitest project (see vitest.config.ts).
 *
 * Three gaps between real browsers and this environment, all patched here
 * rather than in the code under test:
 *
 * 1. jsdom implements no `window.matchMedia` at all. `ThemeStore#resolved`
 *    (src/lib/theme.svelte.ts) has to keep calling it -- resolving 'system'
 *    against the OS is the whole point of that getter -- so the environment
 *    gets the shim instead. The stub always reports `matches: false` (i.e.
 *    "light"), a fixed value chosen so tests that exercise `resolved` while
 *    on 'system' are deterministic rather than depending on the host's own
 *    color-scheme setting.
 *
 * 2. On Node 22+, `globalThis.localStorage` is Node's own experimental
 *    Web Storage global, not jsdom's. Vitest's jsdom environment normally
 *    copies `window.<key>` onto the global for a fixed key list, but it
 *    skips any key already present on `global` unless that key is in its
 *    list -- and `localStorage` isn't. So Node's global wins, and without
 *    `--localstorage-file` it resolves to `undefined`, not a Storage.
 *    Replaced here with a minimal in-memory Storage so `localStorage.clear()`
 *    etc. work the way they do in a real browser tab.
 *
 * 3. jsdom implements no `ResizeObserver` at all -- not even a stub, unlike
 *    matchMedia which at least exists as `undefined`. `trackPill`
 *    (src/lib/actions/pill.ts) constructs one unconditionally, so without
 *    this the `dom` project throws `ReferenceError: ResizeObserver is not
 *    defined` the moment any test imports it. The stub's `observe` is a
 *    no-op: `trackPill` already runs its own initial measurement pass
 *    synchronously before calling `observe`, so tests don't need the
 *    callback to fire on resize -- only `disconnect` needs to be a real,
 *    inspectable call, and a test that needs to see it can `vi.stubGlobal`
 *    its own fake over this one.
 */
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  window.matchMedia = (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false
  }) as MediaQueryList;
}

class MemoryStorage implements Storage {
  #data = new Map<string, string>();

  get length(): number {
    return this.#data.size;
  }

  clear(): void {
    this.#data.clear();
  }

  getItem(key: string): string | null {
    return this.#data.has(key) ? this.#data.get(key)! : null;
  }

  key(index: number): string | null {
    return Array.from(this.#data.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.#data.delete(key);
  }

  setItem(key: string, value: string): void {
    this.#data.set(key, String(value));
  }
}

const memoryStorage = new MemoryStorage();

for (const target of [globalThis, window] as const) {
  Object.defineProperty(target, 'localStorage', {
    value: memoryStorage,
    configurable: true,
    writable: true,
    enumerable: true
  });
}

if (typeof window !== 'undefined' && typeof window.ResizeObserver !== 'function') {
  class ResizeObserverStub {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  }
  for (const target of [globalThis, window] as const) {
    Object.defineProperty(target, 'ResizeObserver', {
      value: ResizeObserverStub,
      configurable: true,
      writable: true,
      enumerable: true
    });
  }
}
