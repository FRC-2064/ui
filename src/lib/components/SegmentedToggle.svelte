<script lang="ts" module>
  // lucide-svelte 0.475 still emits legacy class components, so icons are
  // typed as ComponentType rather than Svelte 5's Component.
  import type { ComponentType } from 'svelte';

  // In the module script so callers can `import { type SegmentedOption }`
  // alongside the component itself.
  export interface SegmentedOption {
    value: string;
    label: string;
    icon?: ComponentType;
    badge?: number;
  }
</script>

<script lang="ts">
  import { trackPill } from '../actions/pill';

  interface Props {
    options: SegmentedOption[];
    value: string;
    /**
     * For a value that lives somewhere other than a plain `$state` -- a store
     * with a setter of its own, say -- where `bind:value` has nothing to write
     * back to. Callers that can bind should bind.
     */
    onchange?: (value: string) => void;
    /**
     * Opt into responsive mobile view-tab behavior (`.segmented-tabs`):
     * stretches full-width below `768px` and hides icons below `545px` when 3+
     * options are present so phone sub-navigation fits cleanly without clipping.
     */
    responsive?: boolean;
    class?: string;
    ariaLabel?: string;
  }

  let {
    options,
    value = $bindable(),
    onchange,
    responsive = false,
    class: className = '',
    ariaLabel
  }: Props = $props();

  let segEl = $state<HTMLElement | null>(null);
  let indEl = $state<HTMLElement | null>(null);
  let indReady = $state(false);

  $effect(() => {
    // Tracked so the pill follows a value change and re-measures if the
    // option set itself changes shape.
    value;
    options.length;

    const seg = segEl;
    const ind = indEl;
    if (!seg || !ind) return;
    return trackPill(seg, ind, (ready) => (indReady = ready));
  });
</script>

<div
  class={`segmented ${responsive ? 'segmented-tabs' : ''} ${className}`.trim()}
  bind:this={segEl}
  role="group"
  aria-label={ariaLabel}
>
  <div class="segmented-indicator" class:is-ready={indReady} bind:this={indEl} aria-hidden="true"></div>
  {#each options as option (option.value)}
    {@const active = option.value === value}
    <button
      type="button"
      aria-pressed={active}
      onclick={() => {
        value = option.value;
        onchange?.(option.value);
      }}
      class="segmented-item"
      class:is-active={active}
    >
      {#if option.icon}
        <option.icon size={16} />
      {/if}
      <span>{option.label}</span>
      {#if option.badge !== undefined && option.badge > 0}
        <span class={`segmented-badge ${active ? '' : 'segmented-badge-alert'}`}>
          {option.badge}
        </span>
      {/if}
    </button>
  {/each}
</div>
