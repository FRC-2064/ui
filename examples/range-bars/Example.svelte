<script lang="ts">
  import {
    CapsuleBarChart,
    Card,
    MetricTile,
    RangeMeter,
    type CapsuleBarItem
  } from '$lib/index';
  import { RotateCcw } from 'lucide-svelte';

  let replay = $state(0);
  const dailyGoal = 12;

  const tenDayRuns: CapsuleBarItem[] = [
    { label: '18', value: 6, secondary: 3, tooltip: 'Nov 18 · 6 PRs, 3 reviews (9 runs)' },
    { label: '19', value: 9, secondary: 5, tooltip: 'Nov 19 · 9 PRs, 5 reviews (14 runs · goal met)' },
    { label: '20', value: 8, secondary: 4, tooltip: 'Nov 20 · 8 PRs, 4 reviews (12 runs · goal met)' },
    { label: '21', value: 5, secondary: 2, tooltip: 'Nov 21 · 5 PRs, 2 reviews (7 runs)' },
    { label: '22', value: 11, secondary: 5, tooltip: 'Nov 22 · 11 PRs, 5 reviews (16 runs · goal met)' },
    { label: '23', value: 0, secondary: 0, tooltip: 'Nov 23 · Shop closed (0 runs)' },
    { label: '24', value: 7, secondary: 3, tooltip: 'Nov 24 · 7 PRs, 3 reviews (10 runs)' },
    { label: '25', value: 10, secondary: 5, tooltip: 'Nov 25 · 10 PRs, 5 reviews (15 runs · goal met)' },
    { label: '26', value: 6, secondary: 3, tooltip: 'Nov 26 · 6 PRs, 3 reviews (9 runs)' },
    {
      label: '27',
      value: 10,
      secondary: 4,
      active: true,
      tooltip: 'Nov 27 (today) · 10 PRs, 4 reviews (14 runs · goal met)'
    }
  ];

  const totalRuns = tenDayRuns.reduce((sum, item) => sum + item.value + (item.secondary ?? 0), 0);
  const daysMet = tenDayRuns.filter((item) => item.value + (item.secondary ?? 0) >= dailyGoal).length;
</script>

<div class="space-y-3">
  <div class="flex justify-end">
    <button type="button" class="btn btn-tonal btn-sm" onclick={() => (replay += 1)}>
      <RotateCcw size={14} />
      <span>Replay load-in</span>
    </button>
  </div>

  {#key replay}
    <div class="grid gap-3 lg:grid-cols-12">
  <Card padding="md" class="flex flex-col justify-between gap-5 lg:col-span-6">
    <div>
      <p class="type-title">Student monthly AI caps</p>
      <p class="type-body-sm type-num mt-0.5" style="color: var(--color-on-surface-variant)">
        Dashed zone marks the $0 – $7.50 comfortable pacing band on a $10.00 cap
      </p>
    </div>

    <div class="space-y-5">
      <RangeMeter
        label="Maya Kowalski"
        valueText="$4.20 / $10.00"
        value={4.2}
        min={0}
        max={12}
        targetMin={0}
        targetMax={7.5}
        status="In range"
        statusTone="success"
      />
      <RangeMeter
        label="Devon Reyes"
        valueText="$8.60 / $10.00"
        value={8.6}
        min={0}
        max={12}
        targetMin={0}
        targetMax={7.5}
        status="Near cap"
        statusTone="warning"
      />
      <RangeMeter
        label="Noah Patel"
        valueText="$11.10 / $10.00"
        value={11.1}
        min={0}
        max={12}
        targetMin={0}
        targetMax={7.5}
        status="Over limit"
        statusTone="error"
      />
    </div>
  </Card>

  <MetricTile
    class="lg:col-span-6"
    label="10-day Banyan runs"
    value={totalRuns}
    unit="runs"
    note={`Daily goal: ${dailyGoal} runs · ${daysMet} of ${tenDayRuns.length} days met`}
    status="Goal met today"
    statusTone="teal"
  >
    {#snippet chart()}
      <CapsuleBarChart
        items={tenDayRuns}
        goal={dailyGoal}
        height={118}
        tone="teal"
        secondaryTone="violet"
        showCheckOnGoal
      />

      <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <span class="inline-flex items-center gap-1.5">
          <span
            class="size-2.5 shrink-0 rounded-full"
            style="background: var(--color-teal);"
            aria-hidden="true"
          ></span>
          <span class="type-body-sm" style="color: var(--color-on-surface-variant)">Code PRs</span>
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span
            class="size-2.5 shrink-0 rounded-full"
            style="background: var(--color-violet);"
            aria-hidden="true"
          ></span>
          <span class="type-body-sm" style="color: var(--color-on-surface-variant)">Reviews & Q&A</span>
        </span>
        <span class="type-body-sm type-num ml-auto" style="color: var(--color-on-surface-subtle)">
          Goal: {dailyGoal} / day
        </span>
      </div>
    {/snippet}
  </MetricTile>
    </div>
  {/key}
</div>
