<script lang="ts">
  import type { Snippet } from 'svelte';

  /**
   * Standard view header: calm sentence-case Google Sans Flex display title,
   * optional supporting stat or description line, and trailing actions slot.
   *
   * Set `compactMobile` to tighten spacing and typography below `768px` (using
   * `.type-headline`, a tighter inline title/actions row, `.type-body-sm` stat
   * copy, and hiding verbose prose descriptions on phones) while preserving the
   * full desktop header at `>= 768px`.
   */
  interface Props {
    title: string;
    stat?: string;
    description?: string;
    caption?: string;
    compactMobile?: boolean;
    actions?: Snippet;
    class?: string;
  }

  let {
    title,
    stat,
    description,
    caption,
    compactMobile = false,
    actions,
    class: className = ''
  }: Props = $props();
</script>

{#if compactMobile}
  <div class={`mb-3 md:mb-6 ${className}`.trim()}>
    <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 md:items-end md:gap-x-4 md:gap-y-3">
      <div class="min-w-0">
        {#if caption}
          <p class="type-body-sm mb-0.5 md:mb-1" style="color: var(--color-on-surface-variant)">
            {caption}
          </p>
        {/if}
        <h1 class="page-header-title text-balance">{title}</h1>
        {#if stat}
          <p
            class="type-body type-num mt-1 hidden md:block"
            style="color: var(--color-on-surface-variant)"
          >
            {stat}
          </p>
        {:else if description}
          <p
            class="type-body mt-1 hidden text-pretty md:block"
            style="color: var(--color-on-surface-variant)"
          >
            {description}
          </p>
        {/if}
      </div>

      {#if actions}
        <div class="flex min-w-0 flex-wrap items-center gap-1.5 md:gap-2">
          {@render actions()}
        </div>
      {/if}
    </div>

    {#if stat}
      <p
        class="type-body-sm type-num mt-0.5 md:hidden"
        style="color: var(--color-on-surface-variant)"
      >
        {stat}
      </p>
    {/if}
  </div>
{:else}
  <div class={`mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 ${className}`.trim()}>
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
{/if}

<style>
  .page-header-title {
    font-size: 20px;
    line-height: 26px;
    font-weight: 500;
    letter-spacing: -0.01em;
    font-variation-settings: 'ROND' 30;
  }

  @media (min-width: 768px) {
    .page-header-title {
      font-size: 26px;
      line-height: 34px;
      font-weight: 500;
      letter-spacing: -0.02em;
      font-variation-settings: 'ROND' 35;
    }
  }
</style>
