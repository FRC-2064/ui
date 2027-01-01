<script lang="ts" module>
  export type MetricStatusTone =
    | 'neutral'
    | 'primary'
    | 'success'
    | 'warning'
    | 'error'
    | 'info'
    | 'teal'
    | 'violet';
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import StatusText from './StatusText.svelte';
  import { EMPTY_METRIC, isEmptyMetric } from '../viz';

  interface Props {
    label: string;
    value?: string | number | null;
    unit?: string;
    /** Primary caption. Put always-visible facts such as verification dates here. */
    note?: string;
    /** Neutral details and alerts stay visible. Routine colored states yield to the note. */
    status?: string;
    statusTone?: MetricStatusTone;
    chart?: Snippet;
    interactive?: boolean;
    onclick?: () => void;
    class?: string;
  }

  let {
    label,
    value = null,
    unit,
    note,
    status,
    statusTone = 'neutral',
    chart,
    interactive = false,
    onclick,
    class: className = ''
  }: Props = $props();

  const detail = $derived(note?.trim());
  const stateLabel = $derived(status?.trim());
  const attention = $derived(statusTone === 'warning' || statusTone === 'error');
  // A neutral label can carry independent context, e.g. a verification date or offline state.
  const showBoth = $derived(
    (attention || statusTone === 'neutral') && stateLabel && detail && stateLabel !== detail
  );
  const caption = $derived(showBoth ? `${stateLabel} · ${detail}` : stateLabel);

  const empty = $derived(isEmptyMetric(value));
  const isInteractive = $derived(interactive || Boolean(onclick));
</script>

{#snippet tileContent()}
  <span class="type-label type-num text-balance" style="color: var(--color-on-surface-variant)">
    {label}
  </span>

  <div class="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
    {#if empty}
      <span
        class="type-metric type-num"
        style="color: var(--color-on-surface-subtle)"
        aria-label="No data"
      >
        {EMPTY_METRIC}
      </span>
    {:else}
      <span class="type-metric type-num" style="color: var(--color-on-surface)">
        {value}
      </span>
      {#if unit}
        <span class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
          {unit}
        </span>
      {/if}
    {/if}
  </div>

  {#if detail || stateLabel}
    <StatusText
      label={caption}
      tone={statusTone}
      fallback={showBoth ? undefined : detail}
      title={!showBoth && detail && detail !== stateLabel ? stateLabel : undefined}
      class="type-num"
      wrap
    />
  {/if}

  {#if chart}
    <div class="mt-2 w-full">
      {@render chart()}
    </div>
  {/if}
{/snippet}

{#if isInteractive}
  <button
    type="button"
    {onclick}
    class={`metric-tile card-interactive w-full min-w-0 text-left ${className}`}
  >
    {@render tileContent()}
  </button>
{:else}
  <div class={`metric-tile min-w-0 ${className}`}>
    {@render tileContent()}
  </div>
{/if}
