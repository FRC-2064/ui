<script lang="ts" module>
  export type RingGaugeTone =
    | 'info'
    | 'primary'
    | 'teal'
    | 'violet'
    | 'success'
    | 'warning'
    | 'error';
</script>

<script lang="ts">
  import { EMPTY_METRIC, rangePosition } from '../viz';
  import { inView } from '../actions/inView';

  interface Props {
    value: number;
    max?: number;
    label?: string;
    displayValue?: string;
    sublabel?: string;
    badge?: string;
    tone?: RingGaugeTone;
    size?: number;
    strokeWidth?: number;
    animate?: boolean;
    class?: string;
  }

  let {
    value,
    max = 100,
    label,
    displayValue,
    sublabel,
    badge,
    tone = 'info',
    size = 152,
    strokeWidth = 14,
    animate = true,
    class: className = ''
  }: Props = $props();

  let revealed = $state(false);
  const shown = $derived(!animate || revealed);

  const toneTokens: Record<
    RingGaugeTone,
    { stroke: string; track: string; badgeBg: string; badgeFg: string }
  > = {
    info: {
      stroke: 'var(--color-info)',
      track: 'var(--color-info-container)',
      badgeBg: 'var(--color-info)',
      badgeFg: 'var(--color-on-info)'
    },
    primary: {
      stroke: 'var(--color-primary)',
      track: 'var(--color-primary-container)',
      badgeBg: 'var(--color-primary)',
      badgeFg: 'var(--color-on-primary)'
    },
    teal: {
      stroke: 'var(--color-teal)',
      track: 'var(--color-teal-track)',
      badgeBg: 'var(--color-teal)',
      badgeFg: 'var(--color-surface-container)'
    },
    violet: {
      stroke: 'var(--color-violet)',
      track: 'var(--color-violet-track)',
      badgeBg: 'var(--color-violet)',
      badgeFg: 'var(--color-surface-container)'
    },
    success: {
      stroke: 'var(--color-success)',
      track: 'var(--color-success-container)',
      badgeBg: 'var(--color-success)',
      badgeFg: 'var(--color-on-success)'
    },
    warning: {
      stroke: 'var(--color-warning)',
      track: 'var(--color-warning-container)',
      badgeBg: 'var(--color-warning)',
      badgeFg: 'var(--color-on-warning)'
    },
    error: {
      stroke: 'var(--color-error)',
      track: 'var(--color-error-container)',
      badgeBg: 'var(--color-error)',
      badgeFg: 'var(--color-on-error)'
    }
  };

  const safeSize = $derived(Number.isFinite(size) && size > 0 ? Math.max(56, size) : 152);
  const safeStroke = $derived(
    Number.isFinite(strokeWidth) && strokeWidth > 0
      ? Math.min(safeSize / 3, Math.max(2, strokeWidth))
      : 14
  );
  const center = $derived(safeSize / 2);
  const radius = $derived(Math.max(1, (safeSize - safeStroke) / 2));
  const circumference = $derived(2 * Math.PI * radius);

  const pct = $derived(rangePosition(value, 0, max));
  const dashOffset = $derived(circumference * (1 - pct / 100));
  const renderedOffset = $derived(shown ? dashOffset : circumference);
  const tokens = $derived(toneTokens[tone]);

  const resolvedDisplay = $derived(
    displayValue !== undefined
      ? displayValue
      : Number.isNaN(value)
        ? EMPTY_METRIC
        : `${Math.round(pct)}%`
  );

  const valueFontSize = $derived(Math.max(15, Math.min(36, Math.round(safeSize * 0.21))));
  const insetPad = $derived(Math.round(safeStroke + Math.max(8, safeSize * 0.05)));

  const ariaLabel = $derived(
    [label, resolvedDisplay, sublabel, badge].filter(Boolean).join(', ') || `${Math.round(pct)}%`
  );
</script>

<div
  use:inView={{ enabled: animate, onEnter: () => (revealed = true) }}
  role="img"
  aria-label={ariaLabel}
  class={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
  style={`width: ${safeSize}px; height: ${safeSize}px;`}
>
  <svg
    width={safeSize}
    height={safeSize}
    viewBox={`0 0 ${safeSize} ${safeSize}`}
    class="block"
    aria-hidden="true"
  >
    <circle
      cx={center}
      cy={center}
      r={radius}
      fill="none"
      stroke={tokens.track}
      stroke-width={safeStroke}
    />
    <circle
      cx={center}
      cy={center}
      r={radius}
      fill="none"
      stroke={tokens.stroke}
      stroke-width={safeStroke}
      stroke-linecap="round"
      stroke-dasharray={circumference}
      stroke-dashoffset={renderedOffset}
      stroke-opacity={shown && pct > 0 ? 1 : 0}
      transform={`rotate(-90 ${center} ${center})`}
      class="ring-gauge-arc"
    />
  </svg>

  <div
    class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
    style={`padding: ${insetPad}px;`}
  >
    {#if label}
      <span
        class="type-label-sm max-w-full truncate"
        style="color: var(--color-on-surface-variant)"
      >
        {label}
      </span>
    {/if}
    <span
      class="ring-gauge-value type-num max-w-full truncate"
      style={`font-size: ${valueFontSize}px; line-height: 1.1; color: var(--color-on-surface);`}
    >
      {resolvedDisplay}
    </span>
    {#if sublabel}
      <span
        class="type-label-sm type-num mt-0.5 max-w-full truncate"
        style="color: var(--color-on-surface-subtle)"
      >
        {sublabel}
      </span>
    {/if}
  </div>

  {#if badge}
    <span
      class="ring-gauge-badge type-label-sm type-num absolute right-0.5 bottom-0.5 inline-flex min-w-6 items-center justify-center rounded-full px-1.5 font-semibold"
      class:is-shown={shown}
      style={`height: 24px; background: ${tokens.badgeBg}; color: ${tokens.badgeFg};`}
      aria-hidden="true"
    >
      {badge}
    </span>
  {/if}
</div>

<style>
  .ring-gauge-arc {
    transition:
      stroke-dashoffset var(--dur-viz-enter) var(--ease-viz-enter),
      stroke-opacity var(--dur-fast-effects) var(--ease-fast-effects);
  }

  .ring-gauge-badge {
    opacity: 0;
    transform: scale(0.65);
    transition:
      transform var(--dur-fast-spatial) var(--ease-fast-spatial) 220ms,
      opacity var(--dur-default-effects) var(--ease-default-effects) 220ms;
  }

  .ring-gauge-badge.is-shown {
    opacity: 1;
    transform: scale(1);
  }

  .ring-gauge-value {
    font-weight: 500;
    letter-spacing: -0.025em;
    font-variation-settings: 'ROND' 45;
  }
</style>
