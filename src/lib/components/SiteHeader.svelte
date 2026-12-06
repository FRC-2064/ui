<script lang="ts">
  import type { Snippet } from 'svelte';
  import { isActive, type NavItem } from '../nav';
  import { trackPill } from '../actions/pill';

  interface Props {
    items: NavItem[];
    /**
     * Current path (`page.url.pathname` in SvelteKit or `Astro.url.pathname`).
     */
    pathname: string;
    /** Brand lockup slot (e.g. 2064 crest + app name). */
    brand?: Snippet;
    /** Right-hand controls: status pill, theme toggle, avatar, sign-out. */
    actions?: Snippet;
  }

  let { items, pathname, brand, actions }: Props = $props();

  let segEl = $state<HTMLElement | null>(null);
  let indEl = $state<HTMLElement | null>(null);
  let indReady = $state(false);
  let scrollY = $state(0);

  const scrolled = $derived(scrollY > 8);

  $effect(() => {
    pathname;
    items.length;

    const seg = segEl;
    const ind = indEl;
    if (!seg || !ind) return;
    return trackPill(seg, ind, (ready) => (indReady = ready));
  });
</script>

<svelte:window bind:scrollY />

<header class="site-header sticky top-0 z-30" class:is-scrolled={scrolled}>
  <div class="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
    {#if brand}
      <div class="shrink-0">{@render brand()}</div>
    {/if}

    <!-- Primary navigation. Hidden below `md`, where BottomNav takes over. -->
    <nav class="hidden overflow-x-auto md:flex md:items-center" aria-label="Views">
      <div class="segmented" bind:this={segEl}>
        <div
          class="segmented-indicator"
          class:is-ready={indReady}
          bind:this={indEl}
          aria-hidden="true"
        ></div>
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
