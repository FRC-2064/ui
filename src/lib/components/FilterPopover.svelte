<script lang="ts">
  import type { Snippet } from 'svelte';
  import { SlidersHorizontal, X } from 'lucide-svelte';
  import { scale } from 'svelte/transition';
  import { dur, fastSpatial, emphasizedAccel } from '../motion';
  import { registerEscapeOverlay } from '../overlayStack';

  interface Props {
    activeCount?: number;
    label?: string;
    onclear?: () => void;
    align?: 'left' | 'right';
    open?: boolean;
    children?: Snippet;
    class?: string;
  }

  let {
    activeCount = 0,
    label = 'Filters',
    onclear,
    align = 'right',
    open = $bindable(false),
    children,
    class: className = ''
  }: Props = $props();

  let rootEl = $state<HTMLElement | null>(null);
  let triggerEl = $state<HTMLButtonElement | null>(null);

  function close(restoreFocus = false) {
    open = false;
    if (restoreFocus) {
      triggerEl?.focus();
    }
  }

  $effect(() => {
    if (!open) return;
    return registerEscapeOverlay((e) => {
      e.preventDefault();
      close(true);
    });
  });

  function handleWindowClick(e: MouseEvent) {
    if (!open || !rootEl) return;
    const target = e.target;
    if (!(target instanceof Node) || !target.isConnected) return;
    if (!rootEl.contains(target)) {
      close(false);
    }
  }
</script>

<svelte:window onclick={handleWindowClick} />

<div class={`relative inline-block ${className}`.trim()} bind:this={rootEl}>
  <button
    type="button"
    bind:this={triggerEl}
    class="filter-chip"
    aria-expanded={open}
    aria-haspopup="dialog"
    style={activeCount > 0
      ? 'background: var(--color-primary-container); color: var(--color-on-primary-container);'
      : undefined}
    onclick={() => {
      open = !open;
    }}
  >
    <SlidersHorizontal size={15} aria-hidden="true" />
    <span>{label}</span>
    {#if activeCount > 0}
      <span
        class="type-num inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 text-[11px] leading-[18px] font-semibold"
        style="background: var(--color-primary); color: var(--color-on-primary);"
      >
        {activeCount}
      </span>
    {/if}
  </button>

  {#if open}
    <div
      role="dialog"
      aria-label={label}
      class={`absolute top-full z-40 mt-2 w-72 max-w-[calc(100vw-2rem)] p-4 sm:w-80 ${
        align === 'left' ? 'left-0 origin-top-left' : 'right-0 origin-top-right'
      }`}
      style="background: var(--color-surface-container-high); color: var(--color-on-surface); border-radius: var(--shape-card); box-shadow: var(--elev-3);"
      in:scale={{ duration: dur.fastSpatial, start: 0.94, opacity: 0, easing: fastSpatial }}
      out:scale={{ duration: dur.fastEffects, start: 0.96, opacity: 0, easing: emphasizedAccel }}
    >
      <div class="mb-3 flex items-center justify-between gap-2">
        <span class="type-title">{label}</span>
        <div class="flex items-center gap-1">
          {#if onclear && activeCount > 0}
            <button type="button" class="btn btn-sm btn-text" onclick={onclear}>
              Clear
            </button>
          {/if}
          <button
            type="button"
            class="icon-btn icon-btn-sm"
            aria-label={`Close ${label.toLowerCase()}`}
            onclick={() => close(true)}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div class="space-y-3">
        {@render children?.()}
      </div>
    </div>
  {/if}
</div>
