<script lang="ts" module>
  export type SectionActionVariant = 'text' | 'tonal';
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';

  /**
   * Google Health section header: sentence-case section title, optional
   * subtitle, and trailing link (`See all`), tonal pill (`Edit`), or custom
   * action snippet.
   */
  interface Props {
    title: string;
    subtitle?: string;
    actionLabel?: string;
    actionHref?: string;
    actionVariant?: SectionActionVariant;
    onaction?: () => void;
    action?: Snippet;
    class?: string;
  }

  let {
    title,
    subtitle,
    actionLabel,
    actionHref,
    actionVariant = 'text',
    onaction,
    action,
    class: className = ''
  }: Props = $props();

  const actionClass = $derived(
    actionVariant === 'tonal' ? 'btn btn-tonal btn-sm' : 'btn btn-text btn-sm'
  );
</script>

<div class={`flex items-center justify-between gap-3 ${className}`}>
  <div class="min-w-0">
    <h2 class="type-title-lg text-balance" style="color: var(--color-on-surface)">
      {title}
    </h2>
    {#if subtitle}
      <p class="type-body-sm mt-0.5 text-pretty" style="color: var(--color-on-surface-variant)">
        {subtitle}
      </p>
    {/if}
  </div>

  {#if action}
    <div class="flex shrink-0 items-center gap-2">
      {@render action()}
    </div>
  {:else if actionLabel}
    {#if actionHref}
      <a href={actionHref} class={`${actionClass} shrink-0`} onclick={onaction}>
        {actionLabel}
      </a>
    {:else}
      <button type="button" class={`${actionClass} shrink-0`} onclick={onaction}>
        {actionLabel}
      </button>
    {/if}
  {/if}
</div>
