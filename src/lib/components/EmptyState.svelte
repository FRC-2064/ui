<script lang="ts">
  import type { ComponentType, Snippet } from 'svelte';

  /**
   * Borderless tonal empty-state card with a centered recessed circular icon
   * well, calm sentence-case title, description, and optional action slot.
   */
  interface Props {
    title: string;
    description?: string;
    icon?: ComponentType;
    action?: Snippet;
    class?: string;
  }

  let {
    title,
    description,
    icon,
    action,
    class: className = ''
  }: Props = $props();
</script>

<div class={`card flex flex-col items-center px-6 py-10 text-center sm:py-12 ${className}`}>
  {#if icon}
    {@const Icon = icon}
    <div
      class="mb-4 grid h-14 w-14 shrink-0 place-items-center rounded-full"
      style="background: var(--color-surface); color: var(--color-on-surface-variant);"
      aria-hidden="true"
    >
      <Icon size={24} />
    </div>
  {/if}

  <h3 class="type-title-lg text-balance" style="color: var(--color-on-surface)">
    {title}
  </h3>

  {#if description}
    <p
      class="type-body mt-1.5 max-w-sm text-pretty"
      style="color: var(--color-on-surface-variant)"
    >
      {description}
    </p>
  {/if}

  {#if action}
    <div class="mt-5 flex flex-wrap items-center justify-center gap-2">
      {@render action()}
    </div>
  {/if}
</div>
