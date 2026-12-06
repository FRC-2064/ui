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
  import { EMPTY_METRIC, isEmptyMetric } from '../viz';

  interface Props {
    label: string;
    value?: string | number | null;
    unit?: string;
    note?: string;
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

  const chipToneClass: Record<MetricStatusTone, string> = {
    neutral: '',
    primary: 'chip-primary',
    success: 'chip-success',
    warning: 'chip-warning',
    error: 'chip-error',
    info: 'chip-info',
    teal: 'chip-teal',
    violet: 'chip-violet'
  };

  const empty = $derived(isEmptyMetric(value));
  const isInteractive = $derived(interactive || Boolean(onclick));
</script>

{#snippet tileContent()}
  <span class="type-label text-balance" style="color: var(--color-on-surface-variant)">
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
        <span class="type-body-sm" style="color: var(--color-on-surface-variant)">
          {unit}
        </span>
      {/if}
    {/if}
  </div>

  {#if note}
    <span class="type-body-sm type-num" style="color: var(--color-on-surface-subtle)">
      {note}
    </span>
  {/if}

  {#if chart}
    <div class="mt-2 w-full">
      {@render chart()}
    </div>
  {/if}

  {#if status}
    <div class="mt-auto pt-1.5">
      <span class={`chip chip-sm type-num ${chipToneClass[statusTone]}`}>
        {status}
      </span>
    </div>
  {/if}
{/snippet}

{#if isInteractive}
  <button
    type="button"
    {onclick}
    class={`metric-tile card-interactive w-full min-w-0 border-0 text-left ${className}`}
  >
    {@render tileContent()}
  </button>
{:else}
  <div class={`metric-tile min-w-0 ${className}`}>
    {@render tileContent()}
  </div>
{/if}
