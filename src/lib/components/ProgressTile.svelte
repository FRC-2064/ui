<script lang="ts" module>
  export type ProgressTileTone = 'teal' | 'blue' | 'violet' | 'neutral';
</script>

<script lang="ts">
  import type { ComponentType } from 'svelte';
  import { EMPTY_METRIC, clampPercent, isEmptyMetric } from '../viz';
  import { inView } from '../actions/inView';

  interface Props {
    label: string;
    value: string;
    subtitle?: string;
    percent: number;
    tone?: ProgressTileTone;
    icon?: ComponentType;
    interactive?: boolean;
    animate?: boolean;
    onclick?: () => void;
    class?: string;
  }

  let {
    label,
    value,
    subtitle,
    percent,
    tone = 'teal',
    icon: Icon,
    interactive = false,
    animate = true,
    onclick,
    class: className = ''
  }: Props = $props();

  let revealed = $state(false);
  const shown = $derived(!animate || revealed);

  const toneTokens: Record<
    ProgressTileTone,
    {
      track: string;
      fill: string;
      text: string;
      muted: string;
      well: string;
      iconColor: string;
    }
  > = {
    teal: {
      track: 'var(--color-teal-track)',
      fill: 'var(--color-teal-fill)',
      text: 'var(--color-on-teal-fill)',
      muted: 'color-mix(in srgb, var(--color-on-teal-fill) 78%, transparent)',
      well: 'var(--color-teal-well)',
      iconColor: 'var(--color-teal)'
    },
    blue: {
      track: 'var(--color-primary-container)',
      fill: 'color-mix(in srgb, var(--color-primary) 26%, var(--color-primary-container))',
      text: 'var(--color-on-primary-container)',
      muted: 'color-mix(in srgb, var(--color-on-primary-container) 78%, transparent)',
      well: 'var(--color-ambient-blue)',
      iconColor: 'var(--color-primary)'
    },
    violet: {
      track: 'var(--color-violet-track)',
      fill: 'var(--color-violet-fill)',
      text: 'var(--color-on-violet-fill)',
      muted: 'color-mix(in srgb, var(--color-on-violet-fill) 78%, transparent)',
      well: 'var(--color-violet-well)',
      iconColor: 'var(--color-violet)'
    },
    neutral: {
      track: 'var(--color-surface-container)',
      fill: 'var(--color-surface-container-highest)',
      text: 'var(--color-on-surface)',
      muted: 'var(--color-on-surface-variant)',
      well: 'var(--color-surface)',
      iconColor: 'var(--color-on-surface-variant)'
    }
  };

  const pct = $derived(clampPercent(percent));
  const renderedPct = $derived(shown ? pct : 0);
  const tokens = $derived(toneTokens[tone]);
  const displayValue = $derived(isEmptyMetric(value) ? EMPTY_METRIC : value);
  const isInteractive = $derived(interactive || Boolean(onclick));
  const tileStyle = $derived(`background: ${tokens.track}; color: ${tokens.text};`);
  const fillStyle = $derived(
    `width: ${renderedPct}%; background: ${tokens.fill}; border-radius: ${
      renderedPct > 0 && renderedPct < 100 ? '0 var(--shape-l) var(--shape-l) 0' : '0'
    };`
  );
  const summaryLabel = $derived(
    `${label}: ${displayValue}${subtitle ? `, ${subtitle}` : ''} (${Math.round(pct)}%)`
  );
</script>

{#snippet innerContent()}
  <span class="progress-tile-fill" style={fillStyle} aria-hidden="true"></span>

  <div class="relative z-10 flex w-full items-center gap-3.5">
    {#if Icon}
      <span
        class="progress-tile-well"
        style={`background: ${tokens.well}; color: ${tokens.iconColor};`}
        aria-hidden="true"
      >
        <Icon size={20} />
      </span>
    {/if}

    <div class="min-w-0 flex-1">
      <div class="type-label truncate" style={`color: ${tokens.muted}`}>
        {label}
      </div>
      <div class="progress-tile-value type-num truncate">
        {displayValue}
      </div>
      {#if subtitle}
        <div class="type-body-sm type-num mt-0.5 truncate" style={`color: ${tokens.muted}`}>
          {subtitle}
        </div>
      {/if}
    </div>
  </div>
{/snippet}

{#if isInteractive}
  <button
    use:inView={{ enabled: animate, onEnter: () => (revealed = true) }}
    type="button"
    {onclick}
    aria-label={summaryLabel}
    class={`progress-tile progress-tile-interactive state-layer ${className}`}
    class:has-icon={Boolean(Icon)}
    style={tileStyle}
  >
    {@render innerContent()}
  </button>
{:else}
  <div
    use:inView={{ enabled: animate, onEnter: () => (revealed = true) }}
    role="progressbar"
    aria-label={label}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(pct)}
    aria-valuetext={`${displayValue}${subtitle ? ` · ${subtitle}` : ''}`}
    class={`progress-tile ${className}`}
    class:has-icon={Boolean(Icon)}
    style={tileStyle}
  >
    {@render innerContent()}
  </div>
{/if}

<style>
  .progress-tile {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    min-height: 76px;
    padding: 14px 18px;
    border: 0;
    border-radius: var(--shape-card);
    overflow: hidden;
    text-align: left;
    font-family: inherit;
    transition: border-radius var(--dur-fast-spatial) var(--ease-fast-spatial);
  }

  .progress-tile.has-icon {
    padding-left: 14px;
  }

  .progress-tile-interactive {
    cursor: pointer;
  }

  .progress-tile-interactive:active {
    border-radius: var(--shape-l);
  }

  .progress-tile-interactive:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  .progress-tile-fill {
    position: absolute;
    inset: 0 auto 0 0;
    z-index: 0;
    pointer-events: none;
    transition:
      width var(--dur-viz-enter) var(--ease-viz-enter),
      border-radius var(--dur-fast-effects) var(--ease-fast-effects);
  }

  .progress-tile-well {
    display: inline-grid;
    place-items: center;
    width: 38px;
    height: 48px;
    flex-shrink: 0;
    border-radius: var(--shape-full);
  }

  .progress-tile-value {
    font-size: 22px;
    line-height: 28px;
    font-weight: 500;
    letter-spacing: -0.015em;
    font-variation-settings: 'ROND' 40;
  }
</style>
