import { MediaQuery } from 'svelte/reactivity';

export interface ReactiveMediaQuery {
  readonly current: boolean;
}

/** Breakpoint (in px) where DataGrid stacks, SiteHeader tabs hide, and BottomNav appears. */
export const MOBILE_BREAKPOINT = 768;

/** Matches viewports below the `md` breakpoint (`< 768px`). */
export const MOBILE_QUERY = '(max-width: 767.98px)';

/** Matches narrow phones (`< 400px`, e.g. 320px–390px). */
export const NARROW_PHONE_QUERY = '(max-width: 399.98px)';

/** Matches touch-first devices (`pointer: coarse`). */
export const COARSE_POINTER_QUERY = '(pointer: coarse)';

/**
 * Creates a Svelte 5 reactive media query backed by `MediaQuery` from
 * `svelte/reactivity`, safely falling back to `fallback` when `window.matchMedia`
 * is unavailable (SSR or non-DOM test environments).
 */
export function createMediaQuery(query: string, fallback = false): ReactiveMediaQuery {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return {
      get current() {
        return fallback;
      }
    };
  }
  return new MediaQuery(query, fallback);
}

function lazyMediaQuery(query: string, fallback = false): ReactiveMediaQuery {
  let mq: ReactiveMediaQuery | undefined;
  return {
    get current() {
      if (!mq) {
        mq = createMediaQuery(query, fallback);
      }
      return mq.current;
    }
  };
}

/**
 * Reactive viewport query matching phones (`< 768px`), aligned with `DataGrid`,
 * `SiteHeader`, and `BottomNav`.
 *
 * Prefer CSS media queries when layout alone is changing; reach for `phone.current`
 * when the DOM structure itself changes (e.g. `FilterDrawer` vs `FilterPopover`
 * or `Directory` expandable list vs desktop card grid).
 */
export const phone: ReactiveMediaQuery = lazyMediaQuery(MOBILE_QUERY, false);

/** Reactive viewport query matching narrow phones (`< 400px`). */
export const narrowPhone: ReactiveMediaQuery = lazyMediaQuery(NARROW_PHONE_QUERY, false);

/** Reactive query matching touch-first pointers (`(pointer: coarse)`). */
export const coarsePointer: ReactiveMediaQuery = lazyMediaQuery(COARSE_POINTER_QUERY, false);
