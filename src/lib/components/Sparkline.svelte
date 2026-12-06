<script lang="ts" module>
  export interface SparklinePoint {
    label?: string;
    value: number | null;
    active?: boolean;
  }

  export type SparklineTone = 'success' | 'primary' | 'teal' | 'violet' | 'warning';
</script>

<script lang="ts">
  import { scalePoints } from '../viz';
  import { inView } from '../actions/inView';

  interface Props {
    points: SparklinePoint[];
    bandMin?: number;
    bandMax?: number;
    target?: number;
    tone?: SparklineTone;
    height?: number;
    showLabels?: boolean;
    animate?: boolean;
    class?: string;
  }

  let {
    points,
    bandMin,
    bandMax,
    target,
    tone = 'primary',
    height = 64,
    showLabels = true,
    animate = true,
    class: className = ''
  }: Props = $props();

  let revealed = $state(false);
  const shown = $derived(!animate || revealed);

  const toneColors: Record<SparklineTone, string> = {
    success: 'var(--color-success)',
    primary: 'var(--color-primary)',
    teal: 'var(--color-teal)',
    violet: 'var(--color-violet)',
    warning: 'var(--color-warning)'
  };

  const safeHeight = $derived(Number.isFinite(height) && height > 0 ? Math.max(24, height) : 64);
  const color = $derived(toneColors[tone]);

  const scaled = $derived(
    scalePoints(
      points.map((p) => p.value),
      {
        width: 100,
        height: safeHeight,
        padX: 5,
        padY: 6,
        include: [bandMin, bandMax, target]
      }
    )
  );

  const bandRect = $derived.by(() => {
    if (
      bandMin === undefined ||
      bandMax === undefined ||
      !Number.isFinite(bandMin) ||
      !Number.isFinite(bandMax)
    ) {
      return null;
    }
    const lo = Math.min(bandMin, bandMax);
    const hi = Math.max(bandMin, bandMax);
    const yTop = scaled.yFor(hi);
    const yBottom = scaled.yFor(lo);
    return {
      y: Math.min(yTop, yBottom),
      height: Math.max(2, Math.abs(yBottom - yTop))
    };
  });

  const targetY = $derived(
    target !== undefined && Number.isFinite(target) ? scaled.yFor(target) : null
  );

  const validPoints = $derived(scaled.points.filter((p) => p.y !== null));

  const emphasizedIndexes = $derived.by(() => {
    const activeSet = new Set<number>();
    points.forEach((pt, idx) => {
      if (pt.active && scaled.points[idx]?.y !== null) activeSet.add(idx);
    });
    if (activeSet.size === 0 && validPoints.length > 0) {
      activeSet.add(validPoints[validPoints.length - 1].index);
    }
    return activeSet;
  });

  const isolatedIndexes = $derived.by(() => {
    const set = new Set<number>();
    for (const seg of scaled.segments) {
      if (seg.length === 1) set.add(seg[0].index);
    }
    return set;
  });

  const renderedDots = $derived(
    validPoints.filter((pt) => {
      if (points.length <= 14) return true;
      return emphasizedIndexes.has(pt.index) || isolatedIndexes.has(pt.index);
    })
  );

  const hasLabels = $derived(
    showLabels && points.some((p) => p.label !== undefined && p.label.trim().length > 0)
  );

  const ariaLabel = $derived.by(() => {
    if (validPoints.length === 0) return 'No trend data';
    const latest = validPoints[validPoints.length - 1].value;
    return `Trend chart with ${validPoints.length} readings, latest ${latest}`;
  });
</script>

<div
  use:inView={{ enabled: animate, onEnter: () => (revealed = true) }}
  role="img"
  aria-label={ariaLabel}
  class={`w-full select-none ${className}`}
>
  <div class="relative w-full" style={`height: ${safeHeight}px;`}>
    <svg
      viewBox={`0 0 100 ${safeHeight}`}
      preserveAspectRatio="none"
      class="block h-full w-full overflow-visible"
      aria-hidden="true"
    >
      {#if bandRect}
        <rect
          x="0"
          y={bandRect.y}
          width="100"
          height={bandRect.height}
          fill={color}
          fill-opacity={shown ? 0.14 : 0}
          class="sparkline-band"
        />
      {/if}

      {#if targetY !== null}
        <line
          x1="0"
          x2="100"
          y1={targetY}
          y2={targetY}
          stroke="var(--color-outline)"
          stroke-opacity="0.65"
          stroke-width="1.25"
          stroke-dasharray="2 3"
          vector-effect="non-scaling-stroke"
        />
      {/if}

      {#if validPoints.length === 0 && targetY === null && bandRect === null}
        <line
          x1="5"
          x2="95"
          y1={safeHeight / 2}
          y2={safeHeight / 2}
          stroke="var(--color-outline-variant)"
          stroke-opacity="0.7"
          stroke-width="1.5"
          stroke-dasharray="3 4"
          vector-effect="non-scaling-stroke"
        />
      {/if}

      {#each scaled.segments as seg, idx (idx)}
        {#if seg.length >= 2}
          <polyline
            fill="none"
            stroke={color}
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            vector-effect="non-scaling-stroke"
            class="sparkline-path"
            class:is-shown={shown}
            points={seg.map((pt) => `${pt.x},${pt.y}`).join(' ')}
          />
        {/if}
      {/each}
    </svg>

    {#each renderedDots as pt, i (pt.index)}
      {@const emphasized = emphasizedIndexes.has(pt.index)}
      <span
        class="sparkline-dot"
        class:is-emphasized={emphasized}
        class:is-shown={shown}
        style={`left: ${pt.x}%; top: ${pt.y}px; background: ${color}; transition-delay: ${120 + Math.min(i * 34, 340)}ms;`}
        aria-hidden="true"
      ></span>
    {/each}
  </div>

  {#if hasLabels}
    <div class="relative mt-1.5 h-5 w-full" aria-hidden="true">
      {#each scaled.points as pt (pt.index)}
        {@const raw = points[pt.index]}
        {#if raw?.label}
          <span
            class="sparkline-label type-label-sm type-num"
            class:is-active={raw.active}
            style={`left: ${pt.x}%;`}
          >
            {raw.label}
          </span>
        {/if}
      {/each}
    </div>
  {/if}
</div>

<style>
  .sparkline-band {
    transition: fill-opacity var(--dur-slow-effects) var(--ease-default-effects);
  }

  .sparkline-path {
    clip-path: inset(-6px 100% -6px -6px);
    transition: clip-path var(--dur-viz-enter) var(--ease-viz-enter);
  }

  .sparkline-path.is-shown {
    clip-path: inset(-6px -6px -6px -6px);
  }

  .sparkline-dot {
    position: absolute;
    width: 5px;
    height: 5px;
    border-radius: var(--shape-full);
    opacity: 0;
    transform: translate(-50%, -50%) scale(0);
    pointer-events: none;
    transition:
      transform var(--dur-fast-spatial) var(--ease-fast-spatial),
      opacity var(--dur-fast-effects) var(--ease-fast-effects);
  }

  .sparkline-dot.is-shown {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }

  .sparkline-dot.is-emphasized {
    width: 8px;
    height: 8px;
    outline: 2px solid var(--color-surface-container);
  }

  .sparkline-label {
    position: absolute;
    top: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    height: 20px;
    padding: 0 4px;
    border-radius: var(--shape-full);
    color: var(--color-on-surface-subtle);
    transform: translate(-50%, -50%);
    white-space: nowrap;
  }

  .sparkline-label.is-active {
    background: var(--color-surface-container-highest);
    color: var(--color-on-surface);
    font-weight: 600;
  }
</style>
