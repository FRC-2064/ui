<script lang="ts">
  import type { Snippet } from 'svelte';
  import { isActive, type NavItem } from '../nav';
  import { trackPill } from '../actions/pill';

  interface Props {
    items: NavItem[];
    /**
     * The current path. SvelteKit passes `page.url.pathname`, Astro passes
     * `Astro.url.pathname` -- the component cannot read either itself,
     * because Astro has no SvelteKit runtime to read it from.
     */
    pathname: string;
    /** The wordmark, and whatever it links to. */
    brand?: Snippet;
    /** Right-hand controls: theme toggle, avatar, role chip. */
    actions?: Snippet;
  }

  let { items, pathname, brand, actions }: Props = $props();

  let segEl = $state<HTMLElement | null>(null);
  let indEl = $state<HTMLElement | null>(null);
  let indReady = $state(false);

  $effect(() => {
    // Tracked so the pill follows navigation, and re-measures when a tab
    // appears -- an admin signing in adds one.
    pathname;
    items.length;

    const seg = segEl;
    const ind = indEl;
    if (!seg || !ind) return;
    return trackPill(seg, ind, (ready) => (indReady = ready));
  });
</script>

<header
  class="site-header sticky top-0 z-30"
  style="background: var(--color-surface); border-bottom: 1px solid var(--color-outline-variant)"
>
  <div class="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
    {#if brand}
      <div class="shrink-0">{@render brand()}</div>
    {/if}

    <!-- Primary navigation. Hidden below `md`, where BottomNav takes over. -->
    <nav class="hidden overflow-x-auto md:flex md:items-center" aria-label="Views">
      <div class="segmented" bind:this={segEl}>
        <div class="segmented-indicator" class:is-ready={indReady} bind:this={indEl} aria-hidden="true"></div>
        {#each items as item (item.href)}
          {@const active = isActive(pathname, item.href)}
          <a
            href={item.href}
            aria-current={active ? 'page' : undefined}
            class="segmented-item"
            class:is-active={active}
          >
            {#if item.icon}
              <item.icon size={16} />
            {/if}
            <span>{item.label}</span>
            {#if item.badge}
              <span class={`segmented-badge ${active ? '' : 'segmented-badge-alert'}`}>
                {item.badge}
              </span>
            {/if}
          </a>
        {/each}
      </div>
    </nav>

    {#if actions}
      <div class="flex shrink-0 items-center gap-2">{@render actions()}</div>
    {/if}
  </div>
</header>
