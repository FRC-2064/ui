<script lang="ts">
  import type { Snippet } from 'svelte';
  import { X } from 'lucide-svelte';
  import { fade, fly } from 'svelte/transition';
  import { dur, defaultSpatial, fastEffects, emphasizedAccel } from '../motion';
  import { focusTrap } from '../actions/focusTrap';
  import { registerEscapeOverlay } from '../overlayStack';

  interface Props {
    open: boolean;
    title?: string;
    description?: string;
    onclose: () => void;
    children?: Snippet;
    footer?: Snippet;
  }

  let { open = $bindable(false), title, description, onclose, children, footer }: Props = $props();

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

    <div class="fixed inset-y-0 right-0 flex max-w-full sm:pl-10">
      <div
        use:focusTrap
        role="dialog"
        aria-modal="true"
        aria-label={title}
        class="z-10 flex w-screen max-w-xl flex-col focus:outline-none sm:rounded-l-[28px] overflow-hidden"
        style="background: var(--color-surface); color: var(--color-on-surface); box-shadow: var(--elev-3);"
        in:fly={{ x: '100%', duration: dur.defaultSpatial, easing: defaultSpatial }}
        out:fly={{ x: '100%', duration: dur.slowEffects, easing: emphasizedAccel }}
      >
        <div
          class="flex items-start justify-between gap-4 px-6 pt-5 pb-4"
          style="background: var(--color-surface-container)"
        >
          <div class="min-w-0">
            {#if title}
              <h2 class="type-headline">{title}</h2>
            {/if}
            {#if description}
              <p class="type-body mt-1" style="color: var(--color-on-surface-variant)">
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

        <div class="flex-1 space-y-5 overflow-y-auto p-6">
          {@render children?.()}
        </div>

        {#if footer}
          <div
            class="flex items-center justify-end gap-2 px-6 py-4"
            style="background: var(--color-surface-container)"
          >
            {@render footer()}
          </div>
        {/if}
      </div>
    </div>
  </div>
{/if}
