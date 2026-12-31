<script lang="ts" module>
  export type StatusTileTone = 'success' | 'warning' | 'error' | 'primary' | 'muted';
</script>

<script lang="ts">
  import type { ComponentType } from 'svelte';
  import StatusText from './StatusText.svelte';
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

  const displayStatus = $derived(isEmptyMetric(status) ? EMPTY_METRIC : status);
</script>

{#snippet content()}
  {#if Icon}
    <Icon size={18} class="shrink-0 max-[360px]:hidden" style="color: var(--color-on-surface-variant)" aria-hidden="true" />
  {/if}

  <div class="min-w-0 flex-1">
    <div class="type-title type-num wrap-anywhere" style="color: var(--color-on-surface)">
      {title}
    </div>
    <StatusText
      label={displayStatus}
      tone={statusTone === 'muted' ? 'neutral' : statusTone}
      class="type-num flex"
      wrap
    />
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
    class={`status-tile card-interactive w-full text-left ${className}`}
  >
    {@render content()}
  </button>
{:else}
  <div class={`status-tile ${className}`}>
    {@render content()}
  </div>
{/if}
