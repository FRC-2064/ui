<script lang="ts">
  import {
    Card,
    MetricTile,
    ProgressTile,
    ProportionBar,
    RingGauge,
    Sparkline,
    StatusPill,
    StatusTile,
    type ProportionSegment,
    type SparklinePoint
  } from '$lib/index';
  import { Award, Cpu, GitBranch, Landmark, MessageSquare, RotateCcw, Sparkles } from 'lucide-svelte';

  let replay = $state(0);

  const dailySpend: SparklinePoint[] = [
    { label: '18', value: 1.12 },
    { label: '19', value: 1.38 },
    { label: '20', value: 0.94 },
    { label: '21', value: 1.48 },
    { label: '22', value: 1.62 },
    { label: '23', value: 1.24 },
    { label: '24', value: 1.54 },
    { label: '25', value: 1.31 },
    { label: '26', value: 1.68 },
    { label: '27', value: 1.42, active: true }
  ];

  const budgetSegments: ProportionSegment[] = [
    { id: 'drivetrain', label: 'Drivetrain & CNC', value: 6840, color: 'var(--color-teal)', note: '$6,840' },
    { id: 'registration', label: 'FIRST registration', value: 6000, color: 'var(--color-primary)', note: '$6,000' },
    { id: 'electronics', label: 'Electronics & vision', value: 3420, color: 'var(--color-violet)', note: '$3,420' },
    { id: 'outreach', label: 'Outreach & pit', value: 2160, color: 'var(--color-warning)', note: '$2,160' }
  ];
</script>

<div class="space-y-3">
  <div class="flex justify-end">
    <button type="button" class="btn btn-tonal btn-sm" onclick={() => (replay += 1)}>
      <RotateCcw size={14} />
      <span>Replay load-in</span>
    </button>
  </div>

  {#key replay}
    <div class="space-y-3">
      <div class="grid gap-3 lg:grid-cols-12">
    <Card padding="md" class="flex flex-col items-center justify-center gap-3 lg:col-span-4">
      <RingGauge
        value={34.8}
        max={50}
        displayValue="$34.80"
        label="Monthly cap"
        sublabel="of $50.00"
        badge="70%"
        tone="info"
        size={160}
        strokeWidth={14}
      />
      <StatusPill tone="success" size="sm" class="type-num">On pace · 11 days left</StatusPill>
    </Card>

    <MetricTile
      class="lg:col-span-8"
      label="Daily Vertex AI spend"
      value="$1.42"
      unit="avg / day"
      note="Target band $1.00 – $1.65 · Goal $1.50 / day"
      status="In target band"
      statusTone="success"
    >
      {#snippet chart()}
        <Sparkline
          points={dailySpend}
          bandMin={1.0}
          bandMax={1.65}
          target={1.5}
          tone="teal"
          height={86}
        />
      {/snippet}
    </MetricTile>
  </div>

  <div class="grid gap-3 sm:grid-cols-2">
    <ProgressTile
      label="Season grants & sponsorships"
      value="$21.4k / $28k"
      subtitle="76% awarded · 4 active partners"
      percent={76}
      tone="teal"
      icon={Award}
    />
    <ProgressTile
      label="Build-season CAD & code milestones"
      value="19 / 24"
      subtitle="79% complete · Week 5 review"
      percent={79}
      tone="violet"
      icon={Cpu}
    />
  </div>

  <div class="grid gap-3 lg:grid-cols-12">
    <Card padding="md" class="flex flex-col justify-between gap-4 lg:col-span-7">
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p class="type-title">Season budget allocation</p>
          <p class="type-body-sm mt-0.5" style="color: var(--color-on-surface-variant)">
            Share of cleared 2026 season spend by category
          </p>
        </div>
        <span class="type-title type-num" style="color: var(--color-on-surface)">$18,420</span>
      </div>

      <ProportionBar segments={budgetSegments} height={14} showLegend />
    </Card>

    <div class="grid grid-cols-2 gap-2.5 lg:col-span-5">
      <StatusTile title="Discord bot" status="Online · 42ms" statusTone="success" icon={MessageSquare} />
      <StatusTile title="Vertex AI" status="Ready" statusTone="success" icon={Sparkles} />
      <StatusTile title="GitHub App" status="12 repos synced" statusTone="primary" icon={GitBranch} />
      <StatusTile title="HCB sync" status="2 pending" statusTone="warning" icon={Landmark} />
    </div>
  </div>
    </div>
  {/key}
</div>
