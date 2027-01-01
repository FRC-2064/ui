<script lang="ts">
  import type { Snippet } from 'svelte';
  import { X } from 'lucide-svelte';
  import { fade, scale } from 'svelte/transition';
  import { dur, fastSpatial, fastEffects, emphasizedAccel } from '../motion';
  import { focusTrap } from '../actions/focusTrap';
  import { registerEscapeOverlay } from '../overlayStack';

  interface Props {
    open: boolean;
    title?: string;
    description?: string;
    /** Hide the header description below `768px` so forms fit comfortably above a phone keyboard. */
    hideDescriptionOnMobile?: boolean;
    onclose: () => void;
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
    children?: Snippet;
    footer?: Snippet;
    class?: string;
  }

  let {
    open = $bindable(false),
    title,
    description,
    hideDescriptionOnMobile = false,
    onclose,
    maxWidth = 'lg',
    children,
    footer,
    class: className = ''
  }: Props = $props();

  const widthStyles = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    '2xl': 'max-w-5xl'
  };

  $effect(() => {
    if (!open) return;
    return registerEscapeOverlay((e) => {
      e.preventDefault();
      onclose();
    });
  });
</script>

{#if open}
  <div class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-6">
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="fixed inset-0"
      style="background: color-mix(in srgb, var(--color-scrim) 52%, transparent)"
      in:fade={{ duration: dur.defaultEffects, easing: fastEffects }}
      out:fade={{ duration: dur.fastEffects, easing: emphasizedAccel }}
      onclick={onclose}
    ></div>

    <div
      use:focusTrap
      role="dialog"
      aria-modal="true"
      aria-label={title}
      class={`relative z-10 my-auto flex max-h-[calc(100dvh-1.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-full flex-col ${widthStyles[maxWidth]} overflow-hidden [overflow-wrap:anywhere] focus:outline-none sm:max-h-[calc(100dvh-3rem)] ${className}`.trim()}
      style="background: var(--color-surface-container); color: var(--color-on-surface); border-radius: var(--shape-xl); box-shadow: var(--elev-3);"
      in:scale={{ duration: dur.fastSpatial, start: 0.92, opacity: 0, easing: fastSpatial }}
      out:scale={{ duration: dur.fastEffects, start: 0.96, opacity: 0, easing: emphasizedAccel }}
    >
      {#if title || description}
        <div class="flex max-h-[36dvh] shrink-0 items-start justify-between gap-3 overflow-y-auto px-4 pt-4 pb-3 sm:gap-4 sm:px-6 sm:pt-6 sm:pb-4">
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
            aria-label="Close dialog"
            title="Close"
          >
            <X size={20} />
          </button>
        </div>
      {/if}

      <div
        class={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-1 sm:px-6 ${
          footer ? 'pb-4 sm:pb-5' : 'pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pb-6'
        }`}
      >
        {@render children?.()}
      </div>

      {#if footer}
        <div
          class="flex shrink-0 flex-wrap items-center justify-end gap-2 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4"
        >
          {@render footer()}
        </div>
      {/if}
    </div>
  </div>
{/if}
