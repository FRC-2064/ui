<script lang="ts" module>
  import type { StatusTone } from './StatusPill.svelte';

  export type StatusTextMode = 'focus' | 'inline';
</script>

<script lang="ts">
  import type { ComponentType, Snippet } from 'svelte';
  import { AlertTriangle, Check, CircleAlert, Info } from 'lucide-svelte';

  /**
   * Subtle inline status indicator for dense lists, grids, and directories (Focus pattern).
   *
   * - In default `mode="focus"`:
   *   - Attention tones (`warning`, `error`) always show `label` (or `children`) with a colored
   *     semantic icon so blockers and failures stand out immediately without pill clutter.
   *   - Routine tones (`neutral`, `neutral-canvas`, `success`, `info`, `primary`, `secondary`,
   *     `teal`, `violet`) render `fallback` (such as a date or normal context) when provided,
   *     preserving the underlying `label` for screen readers via `.sr-only`.
   *   - When `fallback` is omitted (e.g., service health monitoring where status is the subject),
   *     routine tones render cleanly as calm secondary text.
   * - In `mode="inline"` (audit and comparison views):
   *   - Always shows the status `label` with its semantic colored icon while keeping the text calm.
   */
  interface Props {
    label?: string;
    tone?: StatusTone;
    fallback?: string;
    mode?: StatusTextMode;
    /** Let a dashboard caption wrap. Dense rows truncate by default. */
    wrap?: boolean;
    icon?: ComponentType;
    title?: string;
    class?: string;
    children?: Snippet;
  }

  let {
    label,
    tone = 'neutral',
    fallback,
    mode = 'focus',
    wrap = false,
    icon,
    title,
    class: className = '',
    children
  }: Props = $props();

  const toneIconColor: Record<StatusTone, string> = {
    neutral: 'var(--color-on-surface-variant)',
    'neutral-canvas': 'var(--color-on-surface-variant)',
    primary: 'var(--color-primary)',
    secondary: 'var(--color-on-surface-variant)',
    success: 'var(--color-success)',
    warning: 'var(--color-warning)',
    error: 'var(--color-error)',
    info: 'var(--color-info)',
    teal: 'var(--color-teal)',
    violet: 'var(--color-violet)'
  };

  const isAttention = $derived(tone === 'warning' || tone === 'error');
  const trimmedLabel = $derived(label?.trim() ?? '');
  const trimmedFallback = $derived(fallback?.trim() ?? '');
  const hasLabel = $derived(trimmedLabel.length > 0 || Boolean(children));
  const hasFallback = $derived(trimmedFallback.length > 0);
  const showFallback = $derived(
    hasFallback && (!hasLabel || (mode === 'focus' && !isAttention))
  );

  const resolvedIcon = $derived.by((): ComponentType | undefined => {
    if (showFallback) return undefined;
    if (icon) return icon;
    if (tone === 'warning') return AlertTriangle;
    if (tone === 'error') return CircleAlert;
    if (mode === 'inline') {
      if (tone === 'success') return Check;
      if (tone === 'info') return Info;
    }
    return undefined;
  });

  const classes = $derived(
    ['status-text', isAttention && !showFallback ? 'is-attention' : '', className]
      .filter(Boolean)
      .join(' ')
  );
</script>

<span
  class={classes}
  {title}
  data-tone={tone}
  data-state={showFallback ? 'fallback' : isAttention ? 'attention' : 'status'}
>
  {#if showFallback}
    <span class:truncate={!wrap} class:wrap-anywhere={wrap}>{trimmedFallback}</span>
    {#if hasLabel && trimmedLabel !== trimmedFallback}
      <span class="sr-only">
        {#if trimmedLabel}
          {trimmedLabel}
        {:else}
          {@render children?.()}
        {/if}
      </span>
    {/if}
  {:else}
    {#if resolvedIcon}
      {@const Icon = resolvedIcon}
      <Icon
        size={14}
        class="shrink-0"
        style={`color: ${toneIconColor[tone]}`}
        aria-hidden="true"
      />
    {/if}
    <span class:truncate={!wrap} class:wrap-anywhere={wrap}>
      {#if trimmedLabel}
        {trimmedLabel}
      {:else}
        {@render children?.()}
      {/if}
    </span>
  {/if}
</span>
