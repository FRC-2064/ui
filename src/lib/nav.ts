// lucide-svelte 0.475 still emits legacy class components, so icons are typed
// as ComponentType rather than Svelte 5's Component.
import type { ComponentType } from 'svelte';

export interface NavItem {
  href: string;
  label: string;
  /** Optional shorter label for `BottomNav` on narrow phone screens. */
  mobileLabel?: string;
  /** Omit this item from `BottomNav` (for example, an admin tab moved to a header icon). */
  hideOnMobile?: boolean;
  icon?: ComponentType;
  /**
   * A resolved count, not a key. What a badge counts is the app's business --
   * pending expenses in one app, unread messages in the next.
   */
  badge?: number;
}

function normalise(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}

/**
 * Exact match, both sides normalised.
 *
 * Every nav destination is a flat top-level route with no sibling sub-routes,
 * so there is no need for a prefix-matching variant. Trailing slashes are
 * stripped because SvelteKit and Astro disagree about them and the same nav
 * has to light up under both.
 */
export function isActive(pathname: string, href: string): boolean {
  return normalise(pathname) === normalise(href);
}
