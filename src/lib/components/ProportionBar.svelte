<script lang="ts" module>
  export interface ProportionSegment {
    id: string;
    label: string;
    value: number;
    color?: string;
    note?: string;
  }
</script>

<script lang="ts">
  import { EMPTY_METRIC, flowColor, segmentShares } from '../viz';
  import { inView } from '../actions/inView';

  interface Props {
    segments: ProportionSegment[];
    height?: number;
    showLegend?: boolean;
    animate?: boolean;
    class?: string;
  }

  let {
    segments,
    height = 12,
    showLegend = false,
    animate = true,
    class: className = ''
  }: Props = $props();

  let revealed = $state(false);
  const shown = $derived(!animate || revealed);

  const safeHeight = $derived(Number.isFinite(height) && height > 0 ? Math.max(4, height) : 12);

  const shares = $derived(segmentShares(segments.map((s) => s.value)));

  const resolved = $derived(
    segments.map((seg, idx) => {
      const percent = shares[idx] ?? 0;
      const color = seg.color ?? flowColor(idx);
      const pctText =
        percent > 0 && percent < 0.5 ? '<1%' : `${Math.round(percent)}%`;
      return {
        ...seg,
        percent,
        color,
        pctText
      };
    })
  );

  const visibleSlices = $derived(resolved.filter((s) => s.percent > 0));

  const ariaLabel = $derived(
    visibleSlices.length === 0
      ? 'No proportion data'
      : visibleSlices.map((s) => `${s.label} ${s.pctText}`).join(', ')
  );
</script>

<div
  use:inView={{ enabled: animate, onEnter: () => (revealed = true) }}
  class={`w-full ${className}`}
>
  <div
    role="img"
    aria-label={ariaLabel}
    class="proportion-track"
    style={`height: ${safeHeight}px;`}
  >
    {#if visibleSlices.length === 0}
      <span class="proportion-empty" aria-hidden="true"></span>
    {:else}
      {#each visibleSlices as seg, idx (seg.id)}
        <span
          class="proportion-slice"
          class:is-shown={shown}
          style={`flex: ${seg.percent} 0 0%; background: ${seg.color}; transition-delay: ${Math.min(idx * 45, 240)}ms;`}
          title={`${seg.label}: ${seg.pctText}${seg.note ? ` · ${seg.note}` : ''}`}
        ></span>
      {/each}
    {/if}
  </div>

  {#if showLegend}
    {#if resolved.length === 0}
      <div class="type-body-sm type-num mt-2.5" style="color: var(--color-on-surface-subtle)">
        {EMPTY_METRIC}
      </div>
    {:else}
      <ul class="mt-3 flex list-none flex-wrap items-center gap-x-4 gap-y-1.5 p-0">
        {#each resolved as seg (seg.id)}
          <li class="inline-flex min-w-0 items-center gap-1.5">
            <span
              class="size-2.5 shrink-0 rounded-full"
              style={`background: ${seg.color};`}
              aria-hidden="true"
            ></span>
            <span class="type-body-sm truncate" style="color: var(--color-on-surface)">
              {seg.label}
            </span>
            <span class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
              {seg.pctText}
            </span>
            {#if seg.note}
              <span class="type-body-sm type-num" style="color: var(--color-on-surface-subtle)">
                · {seg.note}
              </span>
            {/if}
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</div>

<style>
  .proportion-track {
    display: flex;
    align-items: stretch;
    gap: 3px;
    width: 100%;
    border-radius: var(--shape-full);
    overflow: hidden;
  }

  .proportion-empty {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: var(--shape-full);
    background: var(--color-surface-container-highest);
  }

  .proportion-slice {
    display: block;
    min-width: 4px;
    height: 100%;
    border-radius: var(--shape-full);
    transform-origin: left;
    transform: scaleX(0);
    opacity: 0;
    transition:
      transform var(--dur-viz-bar) var(--ease-viz-enter),
      opacity var(--dur-fast-effects) var(--ease-fast-effects),
      flex-grow var(--dur-default-spatial) var(--ease-default-spatial);
  }

  .proportion-slice.is-shown {
    transform: scaleX(1);
    opacity: 1;
  }
</style>
