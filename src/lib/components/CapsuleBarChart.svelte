<script lang="ts" module>
  export interface CapsuleBarItem {
    label: string;
    value: number;
    secondary?: number;
    active?: boolean;
    goalMet?: boolean;
    tooltip?: string;
  }

  export type CapsuleBarTone = 'teal' | 'primary' | 'violet';
  export type CapsuleBarSecondaryTone = 'primary' | 'violet' | 'warning';
</script>

<script lang="ts">
  import { EMPTY_METRIC, clampPercent } from '../viz';
  import { inView } from '../actions/inView';

  interface Props {
    items: CapsuleBarItem[];
    goal?: number;
    max?: number;
    height?: number;
    tone?: CapsuleBarTone;
    secondaryTone?: CapsuleBarSecondaryTone;
    showCheckOnGoal?: boolean;
    animate?: boolean;
    class?: string;
  }

  let {
    items,
    goal,
    max,
    height = 96,
    tone = 'teal',
    secondaryTone = 'primary',
    showCheckOnGoal = true,
    animate = true,
    class: className = ''
  }: Props = $props();

  let revealed = $state(false);
  const shown = $derived(!animate || revealed);

  const primaryToneColor: Record<CapsuleBarTone, string> = {
    teal: 'var(--color-teal)',
    primary: 'var(--color-primary)',
    violet: 'var(--color-violet)'
  };

  const secondaryToneColor: Record<CapsuleBarSecondaryTone, string> = {
    primary: 'var(--color-primary)',
    violet: 'var(--color-violet)',
    warning: 'var(--color-warning)'
  };

  const safeHeight = $derived(Number.isFinite(height) && height > 0 ? Math.max(36, height) : 96);
  const safeGoal = $derived(goal !== undefined && Number.isFinite(goal) && goal > 0 ? goal : null);

  const normalized = $derived(
    items.map((item) => {
      const primary = Number.isFinite(item.value) && item.value > 0 ? item.value : 0;
      const secondary =
        item.secondary !== undefined && Number.isFinite(item.secondary) && item.secondary > 0
          ? item.secondary
          : 0;
      const total = primary + secondary;
      const met = item.goalMet ?? (safeGoal !== null && total >= safeGoal);
      return {
        ...item,
        primary,
        secondary,
        total,
        met
      };
    })
  );

  const scaleMax = $derived.by(() => {
    if (max !== undefined) {
      return Number.isFinite(max) && max > 0 ? max : 0;
    }
    let ceiling = safeGoal ?? 0;
    for (const item of normalized) {
      if (item.total > ceiling) ceiling = item.total;
    }
    return ceiling;
  });

  const bars = $derived(
    normalized.map((item) => {
      const totalPct = scaleMax > 0 ? clampPercent((item.total / scaleMax) * 100) : 0;
      return {
        ...item,
        totalPct
      };
    })
  );

  const goalPct = $derived(
    safeGoal !== null && scaleMax > 0 ? clampPercent((safeGoal / scaleMax) * 100) : null
  );

  const hasGoalBadge = $derived(showCheckOnGoal && bars.some((b) => b.met));
  const isDense = $derived(items.length > 10);
  const barMaxWidth = $derived(isDense ? 12 : 18);
  const primaryColor = $derived(primaryToneColor[tone]);
  const secondaryColor = $derived(secondaryToneColor[secondaryTone]);

  const ariaLabel = $derived(
    bars.length === 0
      ? 'No bar chart data'
      : `Bar chart with ${bars.length} intervals${safeGoal !== null ? `, goal ${safeGoal}` : ''}`
  );
</script>

<div
  use:inView={{ enabled: animate, onEnter: () => (revealed = true) }}
  role="img"
  aria-label={ariaLabel}
  class={`w-full min-w-0 select-none ${className}`}
>
  {#if bars.length === 0}
    <div
      class="flex items-center justify-center rounded-xl"
      style={`height: ${safeHeight}px; background: var(--color-surface-container-low); color: var(--color-on-surface-subtle);`}
    >
      <span class="type-body-sm type-num">{EMPTY_METRIC}</span>
    </div>
  {:else}
    <div style={`padding-top: ${hasGoalBadge ? 18 : 0}px;`}>
      <div class="relative w-full" style={`height: ${safeHeight}px;`}>
        {#if goalPct !== null}
          <div
            class="capsule-goal-line"
            style={`bottom: ${goalPct}%;`}
            aria-hidden="true"
          ></div>
        {/if}

        <div
          class="relative z-10 flex h-full w-full items-end"
          style={`gap: ${isDense ? '2px' : '6px'};`}
        >
          {#each bars as bar, idx (idx)}
            {@const delayMs = Math.min(idx * 32, 320)}
            <div
              class="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              title={bar.tooltip ?? `${bar.label}: ${bar.total}`}
            >
              {#if showCheckOnGoal && bar.met}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  class="capsule-check mb-0.5 shrink-0"
                  class:is-shown={shown}
                  style={`transition-delay: ${delayMs + 260}ms;`}
                  aria-hidden="true"
                >
                  <path
                    d="M13.36 5.78 Q15.9 8 13.36 10.22 Q13.59 13.59 10.22 13.36 Q8 15.9 5.78 13.36 Q2.41 13.59 2.64 10.22 Q0.1 8 2.64 5.78 Q2.41 2.41 5.78 2.64 Q8 0.1 10.22 2.64 Q13.59 2.41 13.36 5.78 Z"
                    fill={primaryColor}
                  />
                  <path
                    d="M5.4 8.2L7.1 9.9L10.7 6.3"
                    fill="none"
                    stroke="var(--color-surface-container)"
                    stroke-width="1.65"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              {/if}

              {#if bar.totalPct > 0}
                <div
                  class="capsule-stack"
                  class:is-shown={shown}
                  style={`height: ${bar.totalPct}%; max-width: ${barMaxWidth}px; transition-delay: ${delayMs}ms;`}
                >
                  {#if bar.secondary > 0}
                    <span
                      class="capsule-segment"
                      style={`flex: ${bar.secondary} 1 0%; background: ${secondaryColor};`}
                    ></span>
                  {/if}
                  {#if bar.primary > 0}
                    <span
                      class="capsule-segment"
                      style={`flex: ${bar.primary} 1 0%; background: ${primaryColor};`}
                    ></span>
                  {/if}
                </div>
              {:else}
                <span
                  class="capsule-stub"
                  style={`max-width: ${barMaxWidth}px;`}
                ></span>
              {/if}
            </div>
          {/each}
        </div>
      </div>

      <div
        class="mt-2 flex w-full items-center"
        style={`gap: ${isDense ? '2px' : '6px'};`}
        aria-hidden="true"
      >
        {#each bars as bar, idx (idx)}
          <div class="flex min-w-0 flex-1 justify-center">
            <span
              class="capsule-day-label type-label-sm type-num"
              class:is-active={bar.active}
              class:is-dense={isDense}
            >
              {bar.label}
            </span>
          </div>
        {/each}
      </div>
    </div>
  {/if}
</div>

<style>
  .capsule-goal-line {
    position: absolute;
    right: 0;
    left: 0;
    z-index: 0;
    border-top: 1.5px dashed color-mix(in srgb, var(--color-outline) 55%, transparent);
    pointer-events: none;
  }

  .capsule-stack {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 2px;
    width: 100%;
    min-height: 6px;
    flex-shrink: 0;
    transform-origin: bottom;
    transform: scaleY(0);
    opacity: 0;
    transition:
      transform var(--dur-viz-bar) var(--ease-viz-enter),
      opacity var(--dur-fast-effects) var(--ease-fast-effects),
      height var(--dur-default-spatial) var(--ease-default-spatial);
  }

  .capsule-stack.is-shown {
    transform: scaleY(1);
    opacity: 1;
  }

  .capsule-check {
    opacity: 0;
    transform: translateY(5px) scale(0.45);
    transition:
      transform var(--dur-fast-spatial) var(--ease-fast-spatial),
      opacity var(--dur-default-effects) var(--ease-default-effects);
  }

  .capsule-check.is-shown {
    opacity: 1;
    transform: translateY(0) scale(1);
  }

  .capsule-segment {
    display: block;
    width: 100%;
    min-height: 4px;
    border-radius: var(--shape-full);
  }

  .capsule-stub {
    display: block;
    width: 100%;
    height: 4px;
    flex-shrink: 0;
    border-radius: var(--shape-full);
    background: var(--color-surface-container-highest);
  }

  .capsule-day-label {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 22px;
    padding: 0 4px;
    border-radius: var(--shape-full);
    color: var(--color-on-surface-subtle);
    white-space: nowrap;
  }

  .capsule-day-label.is-dense {
    min-width: 18px;
    height: 18px;
    padding: 0 2px;
    font-size: 0.6875rem;
  }

  .capsule-day-label.is-active {
    background: var(--color-surface-container-highest);
    color: var(--color-on-surface);
    font-weight: 600;
  }
</style>
