<script lang="ts" module>
  export type BannerTone = 'info' | 'success' | 'warning' | 'error';
</script>

<script lang="ts">
  import type { ComponentType, Snippet } from 'svelte';
  import { CheckCircle2, CircleAlert, Info, TriangleAlert, X } from 'lucide-svelte';

  /**
   * Full-width borderless tonal callout banner with automatic semantic icon,
   * optional title, action slot, and dismiss control.
   */
  interface Props {
    tone?: BannerTone;
    title?: string;
    dismissible?: boolean;
    ondismiss?: () => void;
    action?: Snippet;
    children?: Snippet;
    class?: string;
  }

  let {
    tone = 'info',
    title,
    dismissible = false,
    ondismiss,
    action,
    children,
    class: className = ''
  }: Props = $props();

  let dismissed = $state(false);

  const toneIcons: Record<BannerTone, ComponentType> = {
    info: Info,
    success: CheckCircle2,
    warning: TriangleAlert,
    error: CircleAlert
  };

  const Icon = $derived(toneIcons[tone]);

  function dismiss() {
    dismissed = true;
    ondismiss?.();
  }
</script>

{#if !dismissed}
  <div
    class={`banner banner-${tone} w-full ${className}`}
    role={tone === 'error' ? 'alert' : 'status'}
  >
    <Icon size={18} class="mt-0.5 shrink-0" aria-hidden="true" />

    <div class="min-w-0 flex-1">
      {#if title}
        <p class="font-semibold leading-5">{title}</p>
      {/if}
      {#if children}
        <div class={title ? 'mt-0.5 font-normal opacity-90' : ''}>
          {@render children()}
        </div>
      {/if}
      {#if action}
        <div class="mt-2.5 flex flex-wrap items-center gap-2">
          {@render action()}
        </div>
      {/if}
    </div>

    {#if dismissible}
      <button
        type="button"
        onclick={dismiss}
        class="icon-btn icon-btn-sm -my-1.5 -mr-1.5 shrink-0"
        style="color: inherit"
        aria-label="Dismiss"
        title="Dismiss"
      >
        <X size={16} />
      </button>
    {/if}
  </div>
{/if}
