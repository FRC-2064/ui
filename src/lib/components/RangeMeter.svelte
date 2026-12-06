<script lang="ts" module>
  export type RangeMeterTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';
</script>

<script lang="ts">
  import { EMPTY_METRIC, rangePosition } from '../viz';
  import { inView } from '../actions/inView';

  interface Props {
    label: string;
    valueText?: string;
    value: number;
    min?: number;
    max: number;
    targetMin?: number;
    targetMax?: number;
    status?: string;
    statusTone?: RangeMeterTone;
    animate?: boolean;
    class?: string;
  }

  let {
    label,
    valueText,
    value,
    min = 0,
    max,
    targetMin,
    targetMax,
    status,
    statusTone = 'success',
    animate = true,
    class: className = ''
  }: Props = $props();

  let revealed = $state(false);
  const shown = $derived(!animate || revealed);

  const toneTokens: Record<RangeMeterTone, { fill: string; chip: string }> = {
    success: { fill: 'var(--color-success)', chip: 'chip-success' },
    warning: { fill: 'var(--color-warning)', chip: 'chip-warning' },
    error: { fill: 'var(--color-error)', chip: 'chip-error' },
    info: { fill: 'var(--color-primary)', chip: 'chip-info' },
    neutral: { fill: 'var(--color-secondary)', chip: '' }
  };

  const hasValidRange = $derived(Number.isFinite(min) && Number.isFinite(max) && max > min);
  const hasValidValue = $derived(hasValidRange && Number.isFinite(value));
  const valuePos = $derived(hasValidValue ? rangePosition(value, min, max) : 0);
  const renderedPos = $derived(shown ? valuePos : 0);

  const targetBand = $derived.by(() => {
    if (!hasValidRange) return null;
    if (targetMin === undefined && targetMax === undefined) return null;
    const rawStart = targetMin !== undefined && Number.isFinite(targetMin) ? targetMin : min;
    const rawEnd = targetMax !== undefined && Number.isFinite(targetMax) ? targetMax : max;
    const p1 = rangePosition(rawStart, min, max);
    const p2 = rangePosition(rawEnd, min, max);
    const left = Math.min(p1, p2);
    const width = Math.abs(p2 - p1);
    return width > 0 ? { left, width } : null;
  });

  const tokens = $derived(toneTokens[statusTone]);
  const displayValueText = $derived(
    valueText !== undefined ? valueText : Number.isNaN(value) ? EMPTY_METRIC : undefined
  );
  const ariaValueText = $derived(
    [displayValueText ?? (hasValidValue ? String(value) : EMPTY_METRIC), status]
      .filter(Boolean)
      .join(' · ')
  );
</script>

<div
  use:inView={{ enabled: animate, onEnter: () => (revealed = true) }}
  class={`flex flex-col gap-2.5 ${className}`}
>
  <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
    <div class="flex min-w-0 flex-wrap items-baseline gap-x-2">
      <span class="type-body font-medium" style="color: var(--color-on-surface)">
        {label}
      </span>
      {#if displayValueText !== undefined}
        <span class="type-body type-num" style="color: var(--color-on-surface-variant)">
          {displayValueText}
        </span>
      {/if}
    </div>

    {#if status}
      <span class={`chip chip-sm type-num shrink-0 ${tokens.chip}`}>
        {status}
      </span>
    {/if}
  </div>

  <div class="relative py-0.5">
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={hasValidRange ? min : 0}
      aria-valuemax={hasValidRange ? max : 100}
      aria-valuenow={hasValidValue ? value : undefined}
      aria-valuetext={ariaValueText}
      class="range-meter-track"
    >
      {#if hasValidValue && valuePos > 0}
        <span
          class="range-meter-fill"
          class:is-shown={shown}
          style={`width: ${renderedPos}%; background: ${tokens.fill};`}
          aria-hidden="true"
        ></span>
      {/if}

      {#if targetBand}
        <span
          class="range-meter-target"
          class:is-shown={shown}
          style={`left: ${targetBand.left}%; width: ${targetBand.width}%;`}
          aria-hidden="true"
        ></span>
      {/if}

      {#if hasValidValue}
        <span
          class="range-meter-thumb"
          class:is-shown={shown}
          style={`left: clamp(8px, ${renderedPos}%, calc(100% - 8px));`}
          aria-hidden="true"
        >
          <span class="range-meter-thumb-dot"></span>
        </span>
      {/if}
    </div>
  </div>
</div>

<style>
  .range-meter-track {
    position: relative;
    width: 100%;
    height: 16px;
    border-radius: var(--shape-full);
    background: var(--color-surface-container-highest);
  }

  .range-meter-fill {
    position: absolute;
    inset: 0 auto 0 0;
    min-width: 0;
    opacity: 0;
    border-radius: var(--shape-full);
    transition:
      width var(--dur-viz-enter) var(--ease-viz-enter),
      min-width var(--dur-fast-effects) var(--ease-fast-effects),
      opacity var(--dur-fast-effects) var(--ease-fast-effects);
  }

  .range-meter-fill.is-shown {
    min-width: 16px;
    opacity: 1;
  }

  .range-meter-target {
    position: absolute;
    top: -2px;
    bottom: -2px;
    border: 1.5px dashed color-mix(in srgb, var(--color-on-surface) 48%, transparent);
    border-radius: var(--shape-full);
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--dur-slow-effects) var(--ease-default-effects) 120ms;
  }

  .range-meter-target.is-shown {
    opacity: 1;
  }

  .range-meter-thumb {
    position: absolute;
    top: 50%;
    display: grid;
    place-items: center;
    width: 16px;
    height: 16px;
    padding: 2.5px;
    border-radius: var(--shape-full);
    background: var(--color-surface);
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.75);
    pointer-events: none;
    transition:
      left var(--dur-viz-enter) var(--ease-viz-enter),
      transform var(--dur-fast-spatial) var(--ease-fast-spatial) 80ms,
      opacity var(--dur-fast-effects) var(--ease-fast-effects);
  }

  .range-meter-thumb.is-shown {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }

  .range-meter-thumb-dot {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: var(--shape-full);
    background: #ffffff;
  }
</style>
