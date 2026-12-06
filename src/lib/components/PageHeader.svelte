<script lang="ts">
  import type { Snippet } from 'svelte';

  /**
   * Standard view header: calm sentence-case Google Sans Flex display title,
   * optional supporting stat or description line, and trailing actions slot.
   */
  interface Props {
    title: string;
    stat?: string;
    description?: string;
    caption?: string;
    actions?: Snippet;
  }

  let { title, stat, description, caption, actions }: Props = $props();
</script>

<div class="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
  <div class="min-w-0">
    {#if caption}
      <p class="type-body-sm mb-1" style="color: var(--color-on-surface-variant)">{caption}</p>
    {/if}
    <h1 class="type-display text-balance">{title}</h1>
    {#if stat}
      <p class="type-body type-num mt-1" style="color: var(--color-on-surface-variant)">
        {stat}
      </p>
    {:else if description}
      <p class="type-body mt-1 text-pretty" style="color: var(--color-on-surface-variant)">
        {description}
      </p>
    {/if}
  </div>

  {#if actions}
    <div class="flex flex-wrap items-center gap-2">
      {@render actions()}
    </div>
  {/if}
</div>
