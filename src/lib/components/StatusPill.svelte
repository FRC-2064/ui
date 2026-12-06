<script lang="ts" module>
  export type StatusTone =
    | 'neutral'
    | 'neutral-canvas'
    | 'primary'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'error'
    | 'info'
    | 'teal'
    | 'violet';

  export type StatusPillSize = 'sm' | 'md';
</script>

<script lang="ts">
  import type { ComponentType, Snippet } from 'svelte';

  /**
   * Filled, borderless semantic status pill. Neutral pills automatically recess
   * when placed inside cards or segmented list rows; use `neutral-canvas` to
   * keep the container-high fill regardless of surface.
   */
  interface Props {
    tone?: StatusTone;
    size?: StatusPillSize;
    icon?: ComponentType;
    title?: string;
    class?: string;
    children?: Snippet;
  }

  let {
    tone = 'neutral',
    size = 'md',
    icon,
    title,
    class: className = '',
    children
  }: Props = $props();

  const toneClass: Record<StatusTone, string> = {
    neutral: '',
    'neutral-canvas': 'chip-on-canvas',
    primary: 'chip-primary',
    secondary: 'chip-secondary',
    success: 'chip-success',
    warning: 'chip-warning',
    error: 'chip-error',
    info: 'chip-info',
    teal: 'chip-teal',
    violet: 'chip-violet'
  };

  const classes = $derived(
    ['chip', toneClass[tone], size === 'sm' ? 'chip-sm' : '', className]
      .filter(Boolean)
      .join(' ')
  );
</script>

<span class={classes} {title}>
  {#if icon}
    {@const Icon = icon}
    <Icon size={size === 'sm' ? 12 : 14} class="shrink-0" aria-hidden="true" />
  {/if}
  {@render children?.()}
</span>
