<script lang="ts" module>
  export type DrawerSide = 'right' | 'left' | 'bottom';
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import { X } from 'lucide-svelte';
  import { fade, fly } from 'svelte/transition';
  import { dur, defaultSpatial, fastEffects, emphasizedAccel } from '../motion';
  import { focusTrap } from '../actions/focusTrap';
  import { phone } from '../viewport';
  import { registerEscapeOverlay } from '../overlayStack';

  interface Props {
    open: boolean;
    title?: string;
    description?: string;
    /** Hide the header description below `768px` to keep compact phone drawers focused. */
    hideDescriptionOnMobile?: boolean;
    /** Drawer edge. Defaults to `'right'`. */
    side?: DrawerSide;
    /**
     * Present as a bottom sheet on phone viewports (`< 768px`) while keeping
     * `side` (`'right'` or `'left'`) on wider screens.
     */
    mobileBottom?: boolean;
    onclose: () => void;
    children?: Snippet;
    footer?: Snippet;
    class?: string;
  }

  let {
    open = $bindable(false),
    title,
    description,
    hideDescriptionOnMobile = false,
    side = 'right',
    mobileBottom = false,
    onclose,
    children,
    footer,
    class: className = ''
  }: Props = $props();

  const effectiveSide = $derived<DrawerSide>(
    side === 'bottom' || (mobileBottom && phone.current) ? 'bottom' : side
  );

  const flyIn = $derived(
    effectiveSide === 'bottom'
      ? { y: '100%', duration: dur.defaultSpatial, easing: defaultSpatial }
      : {
          x: effectiveSide === 'left' ? '-100%' : '100%',
          duration: dur.defaultSpatial,
          easing: defaultSpatial
        }
  );

  const flyOut = $derived(
    effectiveSide === 'bottom'
      ? { y: '100%', duration: dur.slowEffects, easing: emphasizedAccel }
      : {
          x: effectiveSide === 'left' ? '-100%' : '100%',
          duration: dur.slowEffects,
          easing: emphasizedAccel
        }
  );

  const containerClass = $derived(
    effectiveSide === 'bottom'
      ? 'fixed inset-x-0 bottom-0 flex justify-center'
      : effectiveSide === 'left'
        ? 'fixed inset-y-0 left-0 flex max-w-full sm:pr-10'
        : 'fixed inset-y-0 right-0 flex max-w-full sm:pl-10'
  );

  const panelClass = $derived(
    effectiveSide === 'bottom'
      ? 'z-10 flex max-h-[min(90dvh,calc(100dvh-env(safe-area-inset-top)-1rem))] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] [overflow-wrap:anywhere] focus:outline-none'
      : effectiveSide === 'left'
        ? 'z-10 flex h-dvh max-h-dvh w-screen max-w-xl flex-col overflow-hidden [overflow-wrap:anywhere] focus:outline-none sm:rounded-r-[28px]'
        : 'z-10 flex h-dvh max-h-dvh w-screen max-w-xl flex-col overflow-hidden [overflow-wrap:anywhere] focus:outline-none sm:rounded-l-[28px]'
  );

  $effect(() => {
    if (!open) return;
    return registerEscapeOverlay((e) => {
      e.preventDefault();
      onclose();
    });
  });
</script>

{#if open}
  <div class="fixed inset-0 z-50 overflow-hidden">
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="fixed inset-0"
      style="background: color-mix(in srgb, var(--color-scrim) 52%, transparent)"
      in:fade={{ duration: dur.defaultEffects, easing: fastEffects }}
      out:fade={{ duration: dur.fastEffects, easing: emphasizedAccel }}
      onclick={onclose}
    ></div>

    <div class={containerClass}>
      <div
        use:focusTrap
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-side={effectiveSide}
        class={`${panelClass} ${className}`.trim()}
        style="background: var(--color-surface); color: var(--color-on-surface); box-shadow: var(--elev-3);"
        in:fly={flyIn}
        out:fly={flyOut}
      >
        <div
          class={`shrink-0 ${
            effectiveSide === 'bottom'
              ? 'px-4 pt-2.5 pb-3 sm:px-6 sm:pt-3 sm:pb-4'
              : 'px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 sm:px-6 sm:pt-5 sm:pb-4'
          }`}
          style="background: var(--color-surface-container)"
        >
          {#if effectiveSide === 'bottom'}
            <div class="mb-2.5 flex justify-center" aria-hidden="true">
              <span
                class="block h-1 w-9 rounded-full"
                style="background: var(--color-outline-variant)"
              ></span>
            </div>
          {/if}

          <div class="flex max-h-[32dvh] items-start justify-between gap-3 overflow-y-auto sm:gap-4">
            <div class="min-w-0">
              {#if title}
                <h2 class="type-headline">{title}</h2>
              {/if}
              {#if description}
                <p
                  class={`type-body mt-1 ${hideDescriptionOnMobile ? 'hidden md:block' : ''}`.trim()}
                  style="color: var(--color-on-surface-variant)"
                >
                  {description}
                </p>
              {/if}
            </div>
            <button
              type="button"
              onclick={onclose}
              class="icon-btn icon-btn-sm shrink-0"
              aria-label="Close drawer"
              title="Close"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div
          class={`min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:p-6 ${
            footer ? '' : 'pb-[max(1.25rem,env(safe-area-inset-bottom))]'
          }`.trim()}
        >
          {@render children?.()}
        </div>

        {#if footer}
          <div
            class="flex shrink-0 flex-wrap items-center justify-end gap-2 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4"
            style="background: var(--color-surface-container)"
          >
            {@render footer()}
          </div>
        {/if}
      </div>
    </div>
  </div>
{/if}
