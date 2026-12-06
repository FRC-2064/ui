<script lang="ts" module>
  export type CardVariant = 'default' | 'recessed' | 'well' | 'tinted';
  export type CardPadding = 'none' | 'sm' | 'md' | 'lg';
  export type CardTag = 'div' | 'section' | 'article';
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';

  /**
   * Borderless tonal surface card. Hierarchy comes from tonal stepping
   * (`default`, `recessed`, `well`, `tinted`) rather than borders or shadows.
   */
  interface Props {
    variant?: CardVariant;
    interactive?: boolean;
    padding?: CardPadding;
    tag?: CardTag;
    onclick?: () => void;
    class?: string;
    children?: Snippet;
  }

  let {
    variant = 'default',
    interactive = false,
    padding = 'md',
    tag = 'div',
    onclick,
    class: className = '',
    children
  }: Props = $props();

  const variantClass: Record<CardVariant, string> = {
    default: 'card',
    recessed: 'card-recessed',
    well: 'card-well',
    tinted: 'card-tinted'
  };

  const paddingClass: Record<CardPadding, string> = {
    none: '',
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-6'
  };

  const isButton = $derived(Boolean(onclick));

  const classes = $derived(
    [
      variantClass[variant],
      paddingClass[padding],
      interactive || isButton ? 'card-interactive' : '',
      className
    ]
      .filter(Boolean)
      .join(' ')
  );

  function handleKeydown(e: KeyboardEvent) {
    if (!onclick || e.target !== e.currentTarget) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onclick();
    }
  }
</script>

{#if isButton}
  <svelte:element
    this={tag}
    class={classes}
    role="button"
    tabindex={0}
    {onclick}
    onkeydown={handleKeydown}
  >
    {@render children?.()}
  </svelte:element>
{:else}
  <svelte:element this={tag} class={classes}>
    {@render children?.()}
  </svelte:element>
{/if}
