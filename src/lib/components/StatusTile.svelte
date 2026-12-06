<script lang="ts" module>
  export type StatusTileTone = 'success' | 'warning' | 'error' | 'primary' | 'muted';
</script>

<script lang="ts">
  import type { ComponentType } from 'svelte';
  import { EMPTY_METRIC, isEmptyMetric } from '../viz';

  interface Props {
    title: string;
    status: string;
    statusTone?: StatusTileTone;
    icon?: ComponentType;
    href?: string;
    onclick?: () => void;
    class?: string;
  }

  let {
    title,
    status,
    statusTone = 'muted',
    icon: Icon,
    href,
    onclick,
    class: className = ''
  }: Props = $props();

  const toneStyles: Record<
    StatusTileTone,
    { statusColor: string; iconBg: string; iconColor: string }
  > = {
    success: {
      statusColor: 'var(--color-success)',
      iconBg: 'var(--color-success-container)',
      iconColor: 'var(--color-on-success-container)'
    },
    warning: {
      statusColor: 'var(--color-warning)',
      iconBg: 'var(--color-warning-container)',
      iconColor: 'var(--color-on-warning-container)'
    },
    error: {
      statusColor: 'var(--color-error)',
      iconBg: 'var(--color-error-container)',
      iconColor: 'var(--color-on-error-container)'
    },
    primary: {
      statusColor: 'var(--color-primary)',
      iconBg: 'var(--color-primary-container)',
      iconColor: 'var(--color-on-primary-container)'
    },
    muted: {
      statusColor: 'var(--color-on-surface-variant)',
      iconBg: 'var(--color-surface-container-high)',
      iconColor: 'var(--color-on-surface-variant)'
    }
  };

  const styleTokens = $derived(toneStyles[statusTone]);
  const displayStatus = $derived(isEmptyMetric(status) ? EMPTY_METRIC : status);
</script>

{#snippet content()}
  {#if Icon}
    <span
      class="inline-grid size-9 shrink-0 place-items-center rounded-full"
      style={`background: ${styleTokens.iconBg}; color: ${styleTokens.iconColor};`}
      aria-hidden="true"
    >
      <Icon size={18} />
    </span>
  {/if}

  <div class="min-w-0 flex-1">
    <div class="type-title truncate" style="color: var(--color-on-surface)">
      {title}
    </div>
    <div
      class="type-body-sm type-num truncate font-medium"
      style={`color: ${styleTokens.statusColor}`}
    >
      {displayStatus}
    </div>
  </div>
{/snippet}

{#if href}
  <a
    {href}
    {onclick}
    class={`status-tile card-interactive no-underline ${className}`}
  >
    {@render content()}
  </a>
{:else if onclick}
  <button
    type="button"
    {onclick}
    class={`status-tile card-interactive w-full border-0 text-left ${className}`}
  >
    {@render content()}
  </button>
{:else}
  <div class={`status-tile ${className}`}>
    {@render content()}
  </div>
{/if}
