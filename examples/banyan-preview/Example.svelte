<script lang="ts">
  import {
    Avatar,
    Banner,
    CapsuleBarChart,
    Card,
    CodeBlock,
    MetricTile,
    LandscapeBand,
    ProportionBar,
    RangeMeter,
    RingGauge,
    SectionHeader,
    SegmentedList,
    SegmentedRow,
    StatusPill,
    StatusText,
    StatusTile,
    Switch,
    WavyDivider,
    toasts,
    type AvatarTone,
    type CapsuleBarItem,
    type ProportionSegment,
    type StatusTileTone,
    type StatusTone
  } from '$lib/index';
  import {
    Check,
    GitBranch,
    MessageSquare,
    Pause,
    Play,
    RefreshCw,
    RotateCcw,
    ShieldCheck,
    Sparkles,
    Wrench
  } from 'lucide-svelte';

  interface ForumRun {
    id: string;
    student: string;
    avatarTone: AvatarTone;
    repo: string;
    time: string;
    prompt: string;
    cost: string;
    statusLabel: string;
    statusTone: StatusTone;
    traceLabel: string;
    trace: string;
    tools: string[];
    telemetry: string;
    needsApproval?: boolean;
  }

  // Last 7 intervals (24–30) total 48 runs, matching the weekly headline.
  const tenDayRuns: CapsuleBarItem[] = [
    { label: '21', value: 3, secondary: 1, tooltip: 'Nov 21 · 3 chat, 1 code PR' },
    { label: '22', value: 5, secondary: 2, tooltip: 'Nov 22 · 5 chat, 2 code PR' },
    { label: '23', value: 2, secondary: 1, tooltip: 'Nov 23 · 2 chat, 1 code PR' },
    { label: '24', value: 4, secondary: 2, tooltip: 'Nov 24 · 4 chat, 2 code PR' },
    { label: '25', value: 6, secondary: 3, tooltip: 'Nov 25 · 6 chat, 3 code PR' },
    { label: '26', value: 3, secondary: 2, tooltip: 'Nov 26 · 3 chat, 2 code PR' },
    { label: '27', value: 5, secondary: 3, tooltip: 'Nov 27 · 5 chat, 3 code PR' },
    { label: '28', value: 4, secondary: 1, tooltip: 'Nov 28 · 4 chat, 1 code PR' },
    { label: '29', value: 6, secondary: 4, tooltip: 'Nov 29 · 6 chat, 4 code PR' },
    { label: '30', value: 3, secondary: 2, active: true, tooltip: 'Nov 30 · 3 chat, 2 code PR' }
  ];

  const repoSegments: ProportionSegment[] = [
    { id: '2026_comp', label: '2026_comp', value: 22, note: '22 runs' },
    { id: 'cacao', label: 'cacao', value: 12, note: '12 runs' },
    { id: 'ui', label: 'ui', value: 9, note: '9 runs' },
    { id: 'Bromeliad', label: 'Bromeliad', value: 5, note: '5 runs' }
  ];

  const forumRuns: ForumRun[] = [
    {
      id: 'run-maya',
      student: 'Maya K.',
      avatarTone: 'teal',
      repo: '2026_comp',
      time: '6 min ago',
      prompt: 'Tune Kraken X60 drive PID gains for carpet traction drift during 4-piece auto',
      cost: '$0.18',
      statusLabel: 'Completed',
      statusTone: 'success',
      traceLabel: '/chat · gemini-2.5-pro · FRC-2064/2026_comp',
      trace: `prompt: Check SwerveConstants.java drive kP/kV and suggest gains to curb overshoot on high-grip carpet.
reply:  Raised kS from 0.14 to 0.19 V and trimmed drive kP from 0.32 to 0.24; posted WPILib SysId checklist in #banyan.`,
      tools: ['read_file(SwerveConstants.java)', 'search_code(DrivePID)'],
      telemetry: '74% cached · 4.2s'
    },
    {
      id: 'run-devon',
      student: 'Devon R.',
      avatarTone: 'primary',
      repo: 'cacao',
      time: '24 min ago',
      prompt: '/code Add CSV export action to expenses ledger with linked grant column',
      cost: '$0.42',
      statusLabel: 'Needs approval',
      statusTone: 'warning',
      traceLabel: '/code · branch banyan/expenses-csv · FRC-2064/cacao',
      trace: `plan:
  1. Add exportExpensesCsv() helper in src/lib/finance/csv.ts
  2. Wire "Export CSV" tonal button inside PageHeader actions
  3. Verify UTF-8 escaping for vendor commas + run npm run check`,
      tools: ['inspect_schema(expenses)', 'edit_file(csv.ts)', 'npm run check'],
      telemetry: '68% cached · awaiting mentor gate',
      needsApproval: true
    },
    {
      id: 'run-alex',
      student: 'Alex T.',
      avatarTone: 'violet',
      repo: 'ui',
      time: '1 hr ago',
      prompt: 'Audit dark-mode contrast ratios on StatusPill warning container tokens',
      cost: '$0.11',
      statusLabel: 'Cached 86%',
      statusTone: 'teal',
      traceLabel: '/chat · gemini-2.5-pro · FRC-2064/ui',
      trace: `prompt: Verify WCAG AA contrast for --color-warning-container with --color-on-warning-container across dark and light tokens.
reply:  Measured 8.4:1 (dark) and 11.2:1 (light) contrast ratios — passes AAA for standard and compact 11px pills.`,
      tools: ['read_file(ui.css)', 'contrast_audit(dark/light)'],
      telemetry: '86% cached · 2.1s'
    }
  ];

  let paused = $state(false);
  let requireMentorApproval = $state(true);
  let syncedRepos = $state(8);
  let devonApproved = $state(false);
  let expandedRuns = $state<Record<string, boolean>>({
    'run-maya': false,
    'run-devon': false,
    'run-alex': false
  });

  const pendingApprovals = $derived(devonApproved ? 1 : 2);

  const approvalTileStatus = $derived(
    requireMentorApproval ? `${pendingApprovals} waiting` : 'Auto-approve'
  );

  const approvalTileTone = $derived<StatusTileTone>(
    requireMentorApproval ? 'warning' : 'success'
  );

  function togglePause() {
    paused = !paused;
    toasts.show(
      paused
        ? 'Emergency pause enabled · new #banyan runs halted'
        : 'Banyan resumed · listening in #banyan',
      paused ? 'error' : 'success'
    );
  }

  function syncGitHubOrg() {
    syncedRepos = syncedRepos < 12 ? 12 : 8;
    toasts.show(`Synced FRC-2064 org · ${syncedRepos} / 12 repositories indexed`, 'info');
  }

  function focusApprovalRun() {
    expandedRuns['run-devon'] = true;
  }

  function setDevonApproved(approved: boolean) {
    devonApproved = approved;
    toasts.show(
      approved ? 'Approved /code job · draft PR #418 queued' : 'Returned /code job to approval queue',
      approved ? 'success' : 'info'
    );
  }

  function runStatus(run: ForumRun): { label: string; tone: StatusTone } {
    if (!run.needsApproval) {
      return { label: run.statusLabel, tone: run.statusTone };
    }
    if (devonApproved) {
      return { label: 'PR #418 opened', tone: 'info' };
    }
    if (!requireMentorApproval) {
      return { label: 'Auto-queued', tone: 'info' };
    }
    return { label: 'Needs approval', tone: 'warning' };
  }
</script>

<div class="space-y-6">
  <LandscapeBand
    variant="banyan"
    title="Banyan mission control"
    description="Live Vertex AI telemetry, student caps, and #banyan forum activity for FRC-2064."
  >
    <div class="flex flex-wrap items-center gap-2">
      <button type="button" class="btn btn-tonal" onclick={syncGitHubOrg}>
        <RefreshCw size={16} aria-hidden="true" />
        <span>Sync GitHub org</span>
      </button>

      {#if paused}
        <button type="button" class="btn btn-filled" onclick={togglePause}>
          <Play size={16} aria-hidden="true" />
          <span>Resume Banyan</span>
        </button>
      {:else}
        <button type="button" class="btn btn-danger" onclick={togglePause}>
          <Pause size={16} aria-hidden="true" />
          <span>Emergency pause</span>
        </button>
      {/if}
    </div>
  </LandscapeBand>

  {#snippet resumeBannerAction()}
    <button type="button" class="btn btn-sm btn-filled" onclick={togglePause}>
      <Play size={14} aria-hidden="true" />
      <span>Resume Banyan</span>
    </button>
  {/snippet}

  <Banner
    tone={paused ? 'error' : 'success'}
    title={paused ? 'Emergency pause active' : 'Banyan is live in #banyan'}
    action={paused ? resumeBannerAction : undefined}
  >
    {#if paused}
      New Discord forum threads and <span class="type-mono">/code</span> PR jobs are paused. Active jobs have drained cleanly.
    {:else}
      Vertex AI context caching is active across <span class="type-num">{syncedRepos}</span> indexed repos.
      {requireMentorApproval
        ? ' Mentor approval is required before /code opens a PR.'
        : ' Students within cap headroom can open draft /code PRs directly.'}
    {/if}
  </Banner>

  <div class="grid gap-3 lg:grid-cols-12">
    <Card class="flex flex-col items-center justify-center gap-3 text-center lg:col-span-4">
      <RingGauge
        value={32}
        max={50}
        label="Monthly cap"
        sublabel="$32 of $50"
        tone="info"
        size={168}
      />
      <p class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
        $18.00 remaining · resets Dec 1
      </p>
    </Card>

    <MetricTile
      class="lg:col-span-8"
      label="Runs this week"
      value={48}
      unit="runs · 72% cached"
      status={paused ? 'Paused' : 'Bot live'}
      statusTone={paused ? 'error' : 'success'}
    >
      {#snippet chart()}
        <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span class="type-label-sm inline-flex items-center gap-1.5" style="color: var(--color-on-surface-variant)">
              <span
                class="size-2.5 rounded-full"
                style="background: var(--color-teal)"
                aria-hidden="true"
              ></span>
              <span>Chat</span>
            </span>
            <span class="type-label-sm inline-flex items-center gap-1.5" style="color: var(--color-on-surface-variant)">
              <span
                class="size-2.5 rounded-full"
                style="background: var(--color-primary)"
                aria-hidden="true"
              ></span>
              <span>Code PR</span>
            </span>
          </div>
          <span class="type-label-sm type-num" style="color: var(--color-on-surface-subtle)">
            Daily goal: 8 runs
          </span>
        </div>

        <CapsuleBarChart
          items={tenDayRuns}
          goal={8}
          tone="teal"
          secondaryTone="primary"
          height={104}
        />
      {/snippet}
    </MetricTile>
  </div>

  <div class="grid gap-3 md:grid-cols-12">
    <Card class="flex flex-col justify-between gap-5 md:col-span-7">
      <div class="space-y-4">
        <SectionHeader
          title="Student cap headroom"
          subtitle="$10 monthly Vertex AI quota · 75% safe zone"
        />

        <div class="space-y-4">
          <RangeMeter
            label="Maya K."
            valueText="$4.10 / $10"
            value={4.1}
            max={10}
            targetMin={0}
            targetMax={7.5}
            status="In range"
            statusTone="success"
          />
          <RangeMeter
            label="Devon R."
            valueText="$8.90 / $10"
            value={8.9}
            max={10}
            targetMin={0}
            targetMax={7.5}
            status="Near cap"
            statusTone="warning"
          />
          <RangeMeter
            label="Alex T."
            valueText="$10.00 / $10"
            value={10}
            max={10}
            targetMin={0}
            targetMax={7.5}
            status="At cap"
            statusTone="error"
          />
        </div>
      </div>

      <Card variant="recessed" padding="sm">
        <Switch
          bind:checked={requireMentorApproval}
          label="Require mentor approval for /code"
          description={requireMentorApproval
            ? 'Code PR jobs hold for mentor review before pushing a branch.'
            : 'Students with cap headroom can open draft PRs immediately.'}
          class="w-full"
        />
      </Card>
    </Card>

    <div class="flex flex-col gap-3 md:col-span-5">
      <div class="grid grid-cols-2 gap-2.5">
        <StatusTile
          title="Discord"
          status={paused ? 'Paused' : 'Online'}
          statusTone={paused ? 'error' : 'success'}
          icon={MessageSquare}
        />
        <StatusTile
          title="Vertex AI"
          status={paused ? 'Standby' : 'Ready'}
          statusTone={paused ? 'muted' : 'success'}
          icon={Sparkles}
        />
        <StatusTile
          title="GitHub"
          status={`${syncedRepos} / 12 repos`}
          statusTone="primary"
          icon={GitBranch}
          onclick={syncGitHubOrg}
        />
        <StatusTile
          title="Approvals"
          status={approvalTileStatus}
          statusTone={approvalTileTone}
          icon={ShieldCheck}
          onclick={focusApprovalRun}
        />
      </div>

      <Card class="flex flex-1 flex-col justify-between gap-3">
        <div class="flex items-baseline justify-between gap-2">
          <p class="type-title">Top repos</p>
          <span class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
            48 runs this week
          </span>
        </div>

        <ProportionBar segments={repoSegments} showLegend height={12} />
      </Card>
    </div>
  </div>

  <WavyDivider label="Live activity stream" />

  <SegmentedList ariaLabel="Recent Discord forum runs">
    {#each forumRuns as run (run.id)}
      {@const status = runStatus(run)}
      <SegmentedRow
        meta={`${run.repo} · ${run.time}`}
        title={run.student}
        subtitle={run.prompt}
        expandable
        bind:expanded={expandedRuns[run.id]}
      >
        {#snippet leading()}
          <Avatar name={run.student} tone={run.avatarTone} />
        {/snippet}

        {#snippet trailing()}
          <div class="flex flex-col items-end gap-0.5 text-right">
            <p class="type-title type-num">{run.cost}</p>
            <StatusText label={status.label} tone={status.tone} fallback={run.time} />
          </div>
        {/snippet}

        {#snippet detail()}
          <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <StatusPill tone={status.tone} size="sm">{status.label}</StatusPill>
              <span class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
                {run.telemetry}
              </span>
            </div>

            <CodeBlock label={run.traceLabel} code={run.trace} />

            <div class="flex flex-wrap items-center justify-between gap-2.5">
              <div class="flex flex-wrap items-center gap-1.5">
                <span
                  class="type-label-sm inline-flex items-center gap-1 pr-1"
                  style="color: var(--color-on-surface-subtle)"
                >
                  <Wrench size={13} aria-hidden="true" />
                  <span>Tool calls</span>
                </span>
                {#each run.tools as tool (tool)}
                  <span class="type-mono type-body-sm" style="color: var(--color-on-surface-variant)">
                    {tool}
                  </span>
                {/each}
              </div>

              {#if run.needsApproval && requireMentorApproval}
                <div class="flex items-center gap-2">
                  {#if !devonApproved}
                    <button
                      type="button"
                      class="btn btn-sm btn-filled"
                      onclick={() => setDevonApproved(true)}
                    >
                      <Check size={14} aria-hidden="true" />
                      <span>Approve /code PR</span>
                    </button>
                  {:else}
                    <button
                      type="button"
                      class="btn btn-sm btn-secondary"
                      onclick={() => setDevonApproved(false)}
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      <span>Re-queue</span>
                    </button>
                  {/if}
                </div>
              {/if}
            </div>
          </div>
        {/snippet}
      </SegmentedRow>
    {/each}
  </SegmentedList>
</div>
