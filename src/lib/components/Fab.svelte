<script lang="ts">
  import type { ComponentType } from 'svelte';

  /**
   * Google Health squircle Floating Action Button (`.fab`). Supports extended
   * icon + label presentation and optional scroll-driven collapse into a 56px
   * icon-only squircle once `scrollY > 120`.
   */
  interface Props {
    label?: string;
    icon: ComponentType;
    onclick?: () => void;
    href?: string;
    collapseOnScroll?: boolean;
    fixed?: boolean;
    ariaLabel?: string;
    class?: string;
  }

  let {
    label,
    icon,
    onclick,
    href,
    collapseOnScroll = false,
    fixed = false,
    ariaLabel,
    class: className = ''
  }: Props = $props();

  let scrollY = $state(0);

  $effect(() => {
    if (!collapseOnScroll) {
      scrollY = 0;
      return;
    }
    const onScroll = () => {
      scrollY = window.scrollY;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  });

  const collapsed = $derived(!label || (collapseOnScroll && scrollY > 120));
  const accessibleLabel = $derived(ariaLabel ?? (collapsed ? label : undefined));
  const tooltipLabel = $derived(ariaLabel ?? label);
  const Icon = $derived(icon);

  const classes = $derived(
    [
      'fab',
      'fab-animated',
      'no-underline',
      collapsed ? 'is-collapsed' : '',
      fixed ? 'fixed right-4 bottom-[calc(84px+env(safe-area-inset-bottom))] z-40 md:right-6 md:bottom-6' : '',
      className
    ]
      .filter(Boolean)
      .join(' ')
  );
</script>

{#if href}
  <a
    {href}
    class={classes}
    {onclick}
    aria-label={accessibleLabel}
    title={collapsed ? tooltipLabel : undefined}
  >
    <Icon size={22} class="shrink-0" aria-hidden="true" />
    {#if label}
      <span class="fab-label-wrap" class:is-collapsed={collapsed} aria-hidden={collapsed}>
        <span class="fab-label-inner">{label}</span>
      </span>
    {/if}
  </a>
{:else}
  <button
    type="button"
    class={classes}
    {onclick}
    aria-label={accessibleLabel}
    title={collapsed ? tooltipLabel : undefined}
  >
    <Icon size={22} class="shrink-0" aria-hidden="true" />
    {#if label}
      <span class="fab-label-wrap" class:is-collapsed={collapsed} aria-hidden={collapsed}>
        <span class="fab-label-inner">{label}</span>
      </span>
    {/if}
  </button>
{/if}

<style>
  .fab.fab-animated {
    width: auto;
    transition:
      border-radius var(--dur-fast-spatial) var(--ease-fast-spatial),
      padding var(--dur-default-spatial) var(--ease-default-spatial),
      gap var(--dur-default-spatial) var(--ease-default-spatial),
      box-shadow var(--dur-default-effects) var(--ease-default-effects);
  }
  .fab-label-wrap {
    display: grid;
    grid-template-columns: 1fr;
    opacity: 1;
    transition:
      grid-template-columns var(--dur-default-spatial) var(--ease-default-spatial),
      opacity var(--dur-fast-effects) var(--ease-fast-effects);
  }
  .fab-label-wrap.is-collapsed {
    grid-template-columns: 0fr;
    opacity: 0;
  }
  .fab-label-inner {
    overflow: hidden;
    min-width: 0;
  }
</style>
