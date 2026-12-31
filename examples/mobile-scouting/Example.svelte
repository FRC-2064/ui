<script lang="ts">
  import {
    ActionMenu,
    Card,
    DataGrid,
    Directory,
    EmptyState,
    FilterBar,
    FilterDrawer,
    FilterPopover,
    LandscapeMark,
    M3Drawer,
    M3Select,
    M3Textarea,
    PageHeader,
    RingGauge,
    SegmentedList,
    SegmentedRow,
    SegmentedToggle,
    StatusPill,
    StatusText,
    Switch,
    phone,
    toasts,
    type ActionMenuItem,
    type DataGridColumn,
    type FilterOption,
    type SegmentedOption
  } from '$lib/index';
  import {
    Check,
    ChevronDown,
    ClipboardList,
    Compass,
    Download,
    Minus,
    NotebookPen,
    Plus,
    RotateCcw,
    SlidersHorizontal,
    Trophy,
    Undo2,
    Wrench
  } from 'lucide-svelte';

  type ScoutingTab = 'match' | 'pits' | 'rankings';
  type MatchPhase = 'auto' | 'teleop' | 'endgame';
  type ClimbLevel = 'none' | 'park' | 'shallow' | 'deep';
  type Drivetrain = 'swerve' | 'tank' | 'mecanum';

  interface PitRobot {
    id: string;
    team: number;
    name: string;
    drivetrain: Drivetrain;
    climb: ClimbLevel;
    weightLbs: number;
    vision: string;
    intake: string;
    notes: string;
    ready: boolean;
    checkedAt: string;
    issueReason?: string;
    issueDetail?: string;
  }

  interface TeamRanking {
    id: string;
    team: number;
    name: string;
    drivetrain: Drivetrain;
    epa: number;
    autoAvg: number;
    climbRate: number;
    matches: number;
    lastMatch: string;
    reliability: 'solid' | 'watch' | 'issue';
    statusReason?: string;
    statusDetail: string;
  }

  const tabOptions: SegmentedOption[] = [
    { value: 'match', label: 'Match', icon: ClipboardList },
    { value: 'pits', label: 'Pit directory', icon: Wrench },
    { value: 'rankings', label: 'Rankings', icon: Trophy }
  ];

  const phaseOptions: SegmentedOption[] = [
    { value: 'auto', label: 'Auto' },
    { value: 'teleop', label: 'Teleop' },
    { value: 'endgame', label: 'Endgame' }
  ];

  const climbLabels: Record<ClimbLevel, { label: string; pts: number }> = {
    none: { label: 'No climb', pts: 0 },
    park: { label: 'Park', pts: 2 },
    shallow: { label: 'Shallow', pts: 6 },
    deep: { label: 'Deep climb', pts: 12 }
  };

  const drivetrainLabels: Record<Drivetrain, string> = {
    swerve: 'Swerve',
    tank: 'Tank',
    mecanum: 'Mecanum'
  };

  // Fictional demo team numbers (9900-series offseason placeholders — no real team data).
  const pitRobots: PitRobot[] = [
    {
      id: 't-9901',
      team: 9901,
      name: 'Cloudforest Bots',
      drivetrain: 'swerve',
      climb: 'deep',
      weightLbs: 118.4,
      vision: 'Dual tag cameras',
      intake: 'Over-bumper ground roller',
      notes: 'Fast 3-piece auto from center; spare swerve module pre-assembled in pit.',
      ready: true,
      checkedAt: 'Checked Q12'
    },
    {
      id: 't-9902',
      team: 9902,
      name: 'Fern Mechanics',
      drivetrain: 'swerve',
      climb: 'shallow',
      weightLbs: 114.2,
      vision: 'Single front camera',
      intake: 'Coral station chute',
      notes: 'Consistent teleop cycles; prefers outer reef lanes.',
      ready: true,
      checkedAt: 'Checked Q11'
    },
    {
      id: 't-9903',
      team: 9903,
      name: 'Cedar Ridge Demo',
      drivetrain: 'tank',
      climb: 'park',
      weightLbs: 109.8,
      vision: 'Driver camera only',
      intake: 'Fixed hopper funnel',
      notes: 'Strong defensive frame; swapping radio breaker before Qual 18.',
      ready: false,
      checkedAt: 'Checked Q10',
      issueReason: 'Radio breaker swap',
      issueDetail: 'In pit for radio breaker replacement; re-inspection required before Qual 18.'
    },
    {
      id: 't-9904',
      team: 9904,
      name: 'Orchid Robotics',
      drivetrain: 'swerve',
      climb: 'deep',
      weightLbs: 121.0,
      vision: 'Multi-tag odometry fusion',
      intake: 'Dual-stage elevator claw',
      notes: 'Reliable deep hang in 5 seconds; coordinates endgame lane with partners.',
      ready: true,
      checkedAt: 'Checked Q13'
    },
    {
      id: 't-9905',
      team: 9905,
      name: 'Breeze Workshop',
      drivetrain: 'mecanum',
      climb: 'shallow',
      weightLbs: 102.5,
      vision: 'Single tag camera',
      intake: 'Compact coral trough',
      notes: 'Lightweight build; quick battery swaps between back-to-back matches.',
      ready: true,
      checkedAt: 'Checked Q12'
    }
  ];

  const rankings: TeamRanking[] = [
    {
      id: 'r-9904',
      team: 9904,
      name: 'Orchid Robotics',
      drivetrain: 'swerve',
      epa: 54.2,
      autoAvg: 16.4,
      climbRate: 92,
      matches: 8,
      lastMatch: 'Q13',
      reliability: 'solid',
      statusDetail: 'No disconnects or mechanism faults across 8 matches.'
    },
    {
      id: 'r-9901',
      team: 9901,
      name: 'Cloudforest Bots',
      drivetrain: 'swerve',
      epa: 49.8,
      autoAvg: 15.0,
      climbRate: 88,
      matches: 8,
      lastMatch: 'Q12',
      reliability: 'solid',
      statusDetail: 'Clean comms and full teleop uptime across 8 matches.'
    },
    {
      id: 'r-9902',
      team: 9902,
      name: 'Fern Mechanics',
      drivetrain: 'swerve',
      epa: 38.5,
      autoAvg: 10.2,
      climbRate: 75,
      matches: 7,
      lastMatch: 'Q11',
      reliability: 'solid',
      statusDetail: 'Steady cycle times across 7 matches; zero field resets.'
    },
    {
      id: 'r-9905',
      team: 9905,
      name: 'Breeze Workshop',
      drivetrain: 'mecanum',
      epa: 29.1,
      autoAvg: 7.5,
      climbRate: 63,
      matches: 8,
      lastMatch: 'Q12',
      reliability: 'watch',
      statusReason: 'Brownout watch',
      statusDetail: 'Brief voltage dip during Q12 endgame climb; swapping to fresh battery pack.'
    },
    {
      id: 'r-9903',
      team: 9903,
      name: 'Cedar Ridge Demo',
      drivetrain: 'tank',
      epa: 22.4,
      autoAvg: 5.0,
      climbRate: 40,
      matches: 7,
      lastMatch: 'Q10',
      reliability: 'issue',
      statusReason: 'Comms drop in Q10',
      statusDetail: 'Lost radio link for 25s in Q10; pit crew replacing breaker before Qual 18.'
    }
  ];

  const rankingColumns: DataGridColumn[] = [
    { key: 'team', label: 'Team', sortable: true },
    { key: 'autoAvg', label: 'Auto avg', align: 'right', sortable: true, hideBelowMd: true },
    { key: 'climbRate', label: 'Climb %', align: 'right', sortable: true },
    { key: 'epa', label: 'Est. pts', align: 'right', sortable: true }
  ];

  let activeTab = $state<ScoutingTab>('match');

  // Match scouting state
  let matchNumber = $state(14);
  let scoutedTeam = $state('9901');
  let phase = $state<MatchPhase>('teleop');
  let autoCoral = $state(2);
  let autoLeave = $state(true);
  let teleopHigh = $state(5);
  let teleopMid = $state(3);
  let algaeNet = $state(2);
  let missed = $state(1);
  let playedDefense = $state(false);
  let climb = $state<ClimbLevel>('deep');
  let notesOpen = $state(false);
  let matchNotes = $state('Clean cycles from station 2; lined up for deep hang with 14s left.');
  let history = $state<Array<{ label: string; revert: () => void }>>([]);

  const estimatedPoints = $derived(
    (autoLeave ? 3 : 0) +
      autoCoral * 6 +
      teleopHigh * 5 +
      teleopMid * 4 +
      algaeNet * 4 +
      climbLabels[climb].pts
  );

  const totalScored = $derived(autoCoral + teleopHigh + teleopMid + algaeNet);
  const accuracy = $derived(
    totalScored + missed > 0 ? Math.round((totalScored / (totalScored + missed)) * 100) : 100
  );

  function recordStep(label: string, apply: () => void, revert: () => void) {
    apply();
    history = [...history.slice(-19), { label, revert }];
  }

  function undoLast() {
    const last = history.at(-1);
    if (!last) return;
    last.revert();
    history = history.slice(0, -1);
    toasts.show(`Undid ${last.label}`, 'info');
  }

  function resetMatch() {
    autoCoral = 0;
    autoLeave = false;
    teleopHigh = 0;
    teleopMid = 0;
    algaeNet = 0;
    missed = 0;
    playedDefense = false;
    climb = 'none';
    matchNotes = '';
    history = [];
    toasts.show(`Reset Qual ${matchNumber} sheet`, 'info');
  }

  function saveMatch() {
    toasts.show(
      `Saved Qual ${matchNumber} · Team ${scoutedTeam} (${estimatedPoints} est. pts)`,
      'success'
    );
    matchNumber += 1;
    history = [];
  }

  // Pit directory state
  let pitQuery = $state('');
  let pitDrivetrain = $state<string>('all');
  let pitReadyOnly = $state(false);

  const pitDrivetrainOptions: FilterOption[] = [
    { value: 'all', label: 'All', count: pitRobots.length },
    { value: 'swerve', label: 'Swerve', count: pitRobots.filter((r) => r.drivetrain === 'swerve').length },
    { value: 'tank', label: 'Tank', count: pitRobots.filter((r) => r.drivetrain === 'tank').length },
    { value: 'mecanum', label: 'Mecanum', count: pitRobots.filter((r) => r.drivetrain === 'mecanum').length }
  ];

  const filteredPits = $derived.by(() => {
    const q = pitQuery.trim().toLowerCase();
    return pitRobots.filter((r) => {
      if (pitDrivetrain !== 'all' && r.drivetrain !== pitDrivetrain) return false;
      if (pitReadyOnly && !r.ready) return false;
      if (!q) return true;
      return `${r.team} ${r.name} ${r.intake} ${r.vision} ${r.notes}`.toLowerCase().includes(q);
    });
  });

  // Rankings state
  let rankQuery = $state('');
  let rankDrivetrain = $state<string>('all');
  let rankSortBy = $state<string | undefined>('epa');
  let rankSortDir = $state<'asc' | 'desc'>('desc');
  let expandedRankKey = $state<string | null>(null);

  const filteredRankings = $derived.by(() => {
    const q = rankQuery.trim().toLowerCase();
    const list = rankings.filter((r) => {
      if (rankDrivetrain !== 'all' && r.drivetrain !== rankDrivetrain) return false;
      if (!q) return true;
      return `${r.team} ${r.name}`.toLowerCase().includes(q);
    });
    const dir = rankSortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (rankSortBy === 'team') return dir * (a.team - b.team);
      if (rankSortBy === 'autoAvg') return dir * (a.autoAvg - b.autoAvg);
      if (rankSortBy === 'climbRate') return dir * (a.climbRate - b.climbRate);
      return dir * (a.epa - b.epa);
    });
  });

  const overflowActions = $derived<ActionMenuItem[]>([
    {
      label: 'Match notes',
      icon: NotebookPen,
      onclick: () => {
        notesOpen = true;
      }
    },
    {
      label: 'Export demo CSV',
      icon: Download,
      onclick: () => {
        toasts.show('Exported fictional scouting CSV', 'success');
      }
    },
    {
      label: 'Reset match',
      icon: RotateCcw,
      tone: 'danger',
      onclick: resetMatch
    }
  ]);
</script>

<div class="space-y-4">
  <PageHeader
    title="Monstera scouting"
    stat={`Qual ${matchNumber} · ${pitRobots.length} demo teams · offline ready`}
    description="Phone-first match entry, adaptive pit directory, and bottom-sheet filters."
    compactMobile
  >
    {#snippet actions()}
      <LandscapeMark variant="monstera" size={28} />
      <button type="button" class="btn btn-tonal btn-sm" onclick={() => (notesOpen = true)}>
        <NotebookPen size={15} aria-hidden="true" />
        <span>Notes</span>
      </button>
      <ActionMenu label="More scouting actions" items={overflowActions} size="sm" />
    {/snippet}
  </PageHeader>

  <SegmentedToggle
    options={tabOptions}
    bind:value={activeTab}
    responsive
    ariaLabel="Scouting workspace"
  />

  {#if activeTab === 'match'}
    <div class="space-y-3">
      <Card padding="sm" class="flex flex-wrap items-center justify-between gap-2.5">
        <div class="flex min-w-0 flex-1 items-center gap-2">
          <M3Select
            class="min-w-0 flex-1 sm:max-w-[240px]"
            compact
            options={pitRobots.map((r) => ({ value: String(r.team), label: `${r.team} · ${r.name}` }))}
            bind:value={scoutedTeam}
          />
          <span class="type-label type-num shrink-0" style="color: var(--color-on-surface-variant)">
            Q{matchNumber}
          </span>
        </div>

        <SegmentedToggle
          options={phaseOptions}
          bind:value={phase}
          responsive
          class="w-full !bg-[var(--color-surface)] sm:w-auto"
          ariaLabel="Match phase"
        />
      </Card>

      <div class="grid gap-3 md:grid-cols-12">
        <div class="space-y-3 md:col-span-8">
          {#if phase === 'auto'}
            <SegmentedList ariaLabel="Autonomous scoring">
              <SegmentedRow>
                <div class="flex items-center justify-between gap-3">
                  <div class="min-w-0">
                    <p class="type-title">Auto coral scored</p>
                    <p class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
                      6 pts each
                    </p>
                  </div>
                  <div class="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      class="icon-btn icon-btn-tonal"
                      aria-label="Decrease auto coral"
                      title="Decrease auto coral"
                      disabled={autoCoral === 0}
                      onclick={() =>
                        recordStep(
                          'auto coral -1',
                          () => (autoCoral = Math.max(0, autoCoral - 1)),
                          () => (autoCoral += 1)
                        )}
                    >
                      <Minus size={18} />
                    </button>
                    <span class="type-metric type-num w-9 text-center">{autoCoral}</span>
                    <button
                      type="button"
                      class="icon-btn icon-btn-filled"
                      aria-label="Increase auto coral"
                      title="Increase auto coral"
                      onclick={() =>
                        recordStep(
                          'auto coral +1',
                          () => (autoCoral += 1),
                          () => (autoCoral = Math.max(0, autoCoral - 1))
                        )}
                    >
                      <Plus size={18} />
                    </button>
                  </div>
                </div>
              </SegmentedRow>

              <SegmentedRow>
                <Switch
                  bind:checked={autoLeave}
                  label="Left starting line"
                  description="3 pts if robot fully clears the zone during autonomous"
                  class="w-full"
                />
              </SegmentedRow>
            </SegmentedList>
          {:else if phase === 'teleop'}
            <SegmentedList ariaLabel="Teleop scoring counters">
              {#each [
                {
                  key: 'high',
                  label: 'Reef high (L4)',
                  hint: '5 pts each',
                  val: teleopHigh,
                  dec: () =>
                    recordStep(
                      'Reef high -1',
                      () => (teleopHigh = Math.max(0, teleopHigh - 1)),
                      () => (teleopHigh += 1)
                    ),
                  inc: () =>
                    recordStep(
                      'Reef high +1',
                      () => (teleopHigh += 1),
                      () => (teleopHigh = Math.max(0, teleopHigh - 1))
                    )
                },
                {
                  key: 'mid',
                  label: 'Reef mid (L3)',
                  hint: '4 pts each',
                  val: teleopMid,
                  dec: () =>
                    recordStep(
                      'Reef mid -1',
                      () => (teleopMid = Math.max(0, teleopMid - 1)),
                      () => (teleopMid += 1)
                    ),
                  inc: () =>
                    recordStep(
                      'Reef mid +1',
                      () => (teleopMid += 1),
                      () => (teleopMid = Math.max(0, teleopMid - 1))
                    )
                },
                {
                  key: 'algae',
                  label: 'Algae net',
                  hint: '4 pts each',
                  val: algaeNet,
                  dec: () =>
                    recordStep(
                      'Algae net -1',
                      () => (algaeNet = Math.max(0, algaeNet - 1)),
                      () => (algaeNet += 1)
                    ),
                  inc: () =>
                    recordStep(
                      'Algae net +1',
                      () => (algaeNet += 1),
                      () => (algaeNet = Math.max(0, algaeNet - 1))
                    )
                },
                {
                  key: 'missed',
                  label: 'Dropped / missed',
                  hint: 'Tracked for accuracy',
                  val: missed,
                  dec: () =>
                    recordStep(
                      'Missed -1',
                      () => (missed = Math.max(0, missed - 1)),
                      () => (missed += 1)
                    ),
                  inc: () =>
                    recordStep(
                      'Missed +1',
                      () => (missed += 1),
                      () => (missed = Math.max(0, missed - 1))
                    )
                }
              ] as counter (counter.key)}
                <SegmentedRow>
                  <div class="flex items-center justify-between gap-3">
                    <div class="min-w-0">
                      <p class="type-title">{counter.label}</p>
                      <p class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
                        {counter.hint}
                      </p>
                    </div>
                    <div class="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        class="icon-btn icon-btn-tonal"
                        aria-label={`Decrease ${counter.label}`}
                        title={`Decrease ${counter.label}`}
                        disabled={counter.val === 0}
                        onclick={counter.dec}
                      >
                        <Minus size={18} />
                      </button>
                      <span class="type-metric type-num w-9 text-center">{counter.val}</span>
                      <button
                        type="button"
                        class="icon-btn icon-btn-filled"
                        aria-label={`Increase ${counter.label}`}
                        title={`Increase ${counter.label}`}
                        onclick={counter.inc}
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>
                </SegmentedRow>
              {/each}
            </SegmentedList>
          {:else}
            <Card class="space-y-4">
              <div>
                <p class="type-label mb-2" style="color: var(--color-on-surface-variant)">
                  Endgame climb result
                </p>
                <div class="flex flex-wrap gap-1.5" role="group" aria-label="Endgame climb">
                  {#each ['none', 'park', 'shallow', 'deep'] as const as level (level)}
                    <button
                      type="button"
                      class="filter-chip"
                      aria-pressed={climb === level}
                      onclick={() => {
                        const prev = climb;
                        recordStep(
                          `climb: ${climbLabels[level].label}`,
                          () => (climb = level),
                          () => (climb = prev)
                        );
                      }}
                    >
                      <span>{climbLabels[level].label}</span>
                      <span class="type-label-sm type-num opacity-75">+{climbLabels[level].pts}</span>
                    </button>
                  {/each}
                </div>
              </div>

              <Switch
                bind:checked={playedDefense}
                label="Played heavy defense"
                description="Flag for alliance strategy notes"
                class="w-full"
              />
            </Card>
          {/if}
        </div>

        <Card class="flex flex-row items-center justify-between gap-3 sm:gap-4 md:col-span-4 md:flex-col md:justify-center">
          <RingGauge
            value={accuracy}
            max={100}
            size={phone.current ? 128 : 148}
            strokeWidth={phone.current ? 12 : 14}
            tone="teal"
            label="Accuracy"
            sublabel={`${totalScored}/${totalScored + missed} cycles`}
          />
          <div class="min-w-0 flex-1 space-y-1.5 md:w-full md:text-center">
            <p class="type-label" style="color: var(--color-on-surface-variant)">Est. match score</p>
            <p class="type-metric-hero type-num">{estimatedPoints}</p>
            <p class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
              {climbLabels[climb].label}
              {#if climbLabels[climb].pts > 0} · +{climbLabels[climb].pts} pts{/if}
            </p>
          </div>
        </Card>
      </div>

      <div class="mobile-action-bar" role="region" aria-label="Match actions">
        <div class="min-w-0">
          <p class="type-title type-num">Team {scoutedTeam} · {estimatedPoints} pts</p>
          <p class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
            {history.length > 0 ? `${history.length} recent edits` : 'Ready to submit'}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            disabled={history.length === 0}
            onclick={undoLast}
          >
            <Undo2 size={15} aria-hidden="true" />
            <span>Undo</span>
          </button>
          <button type="button" class="btn btn-filled btn-sm" onclick={saveMatch}>
            <Check size={15} aria-hidden="true" />
            <span>Save match</span>
          </button>
        </div>
      </div>
    </div>
  {:else if activeTab === 'pits'}
    <div class="space-y-3">
      <FilterBar
        options={pitDrivetrainOptions}
        bind:value={pitDrivetrain}
        mobileOptions="scroll"
        showSearch
        bind:search={pitQuery}
        searchPlaceholder="Find team, intake, or vision…"
      >
        {#snippet trailing()}
          {#if phone.current}
            <FilterDrawer
              activeCount={Number(pitReadyOnly)}
              count={filteredPits.length}
              resultLabel="robot"
              resultLabelPlural="robots"
              onclear={() => {
                pitDrivetrain = 'all';
                pitReadyOnly = false;
              }}
            >
              <Switch
                bind:checked={pitReadyOnly}
                label="Inspection ready only"
                description="Hide teams currently undergoing pit repairs"
                class="w-full"
              />
            </FilterDrawer>
          {:else}
            <FilterPopover
              activeCount={Number(pitReadyOnly)}
              onclear={() => {
                pitReadyOnly = false;
              }}
            >
              <Switch
                bind:checked={pitReadyOnly}
                label="Inspection ready only"
                description="Hide teams currently undergoing pit repairs"
                class="w-full"
              />
            </FilterPopover>
          {/if}
        {/snippet}
      </FilterBar>

      <Directory
        items={filteredPits}
        itemKey={(r) => r.id}
        ariaLabel="Pit scouting directory"
        columns={3}
      >
        {#snippet summary(robot)}
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="type-title type-num">{robot.team} · {robot.name}</p>
              <p class="type-body-sm type-num mt-0.5" style="color: var(--color-on-surface-variant)">
                {drivetrainLabels[robot.drivetrain]} · {robot.weightLbs} lb
              </p>
              <StatusText
                label={robot.issueReason}
                tone={robot.ready ? 'neutral' : 'warning'}
                fallback={robot.checkedAt}
                class="mt-1"
              />
            </div>
          </div>
        {/snippet}

        {#snippet details(robot)}
          {#if !robot.ready && robot.issueDetail}
            <div class="space-y-1.5">
              <StatusPill tone="warning" size="sm">Re-inspection required</StatusPill>
              <p class="type-body-sm" style="color: var(--color-on-surface-variant)">
                {robot.issueDetail}
              </p>
            </div>
          {:else}
            <p class="type-body-sm" style="color: var(--color-on-surface-variant)">
              <strong style="color: var(--color-on-surface)">Inspection:</strong> Passed
            </p>
          {/if}
          <p class="type-body-sm" style="color: var(--color-on-surface-variant)">
            <strong style="color: var(--color-on-surface)">Climb:</strong> {climbLabels[robot.climb].label} ·
            <strong style="color: var(--color-on-surface)">Vision:</strong> {robot.vision}
          </p>
          <p class="type-body-sm" style="color: var(--color-on-surface-variant)">
            <strong style="color: var(--color-on-surface)">Intake:</strong> {robot.intake}
          </p>
          <p class="type-body-sm" style="color: var(--color-on-surface-variant)">
            {robot.notes}
          </p>
        {/snippet}

        {#snippet empty()}
          <EmptyState
            icon={Compass}
            title="No robots match this filter"
            description="Clear the search or drivetrain filter to view all demo pits."
          />
        {/snippet}
      </Directory>
    </div>
  {:else}
    <div class="space-y-3">
      <FilterBar
        options={phone.current ? [] : pitDrivetrainOptions}
        bind:value={rankDrivetrain}
        showSearch
        bind:search={rankQuery}
        searchPlaceholder="Find team number or name…"
      >
        {#snippet trailing()}
          {#if phone.current}
            <FilterDrawer
              columns={rankingColumns}
              defaultSort="epa"
              bind:sortBy={rankSortBy}
              bind:sortDir={rankSortDir}
              activeCount={Number(rankDrivetrain !== 'all')}
              count={filteredRankings.length}
              resultLabel="team"
              resultLabelPlural="teams"
              onclear={() => {
                rankDrivetrain = 'all';
              }}
            >
              <div>
                <p class="type-label mb-2">Drivetrain</p>
                <FilterBar options={pitDrivetrainOptions} bind:value={rankDrivetrain} />
              </div>
            </FilterDrawer>
          {/if}
        {/snippet}
      </FilterBar>

      <DataGrid
        columns={rankingColumns}
        rows={filteredRankings}
        rowKey={(r) => r.id}
        gridTemplate="minmax(0, 2fr) 96px 104px 124px"
        bind:sortBy={rankSortBy}
        bind:sortDir={rankSortDir}
        bind:expandedKey={expandedRankKey}
        hideMobileSort={phone.current}
        ariaLabel="Demo scouting rankings"
      >
        {#snippet row(item, { expanded })}
          <div class="grid grid-cols-[minmax(0,1fr)_max-content] items-center gap-x-2 gap-y-1 md:contents">
            <div class="min-w-0">
              <p class="type-title type-num truncate">{item.team} · {item.name}</p>
              <StatusText
                label={item.statusReason}
                tone={item.reliability === 'issue' ? 'error' : item.reliability === 'watch' ? 'warning' : 'neutral'}
                fallback={`${drivetrainLabels[item.drivetrain]} · ${item.matches} matches · ${item.lastMatch}`}
                class="mt-0.5"
              />
            </div>

            <span
              class="type-body-sm type-num hidden text-right md:block"
              style="color: var(--color-on-surface-variant)"
            >
              {item.autoAvg.toFixed(1)}
            </span>

            <span
              class="type-body-sm type-num text-right max-md:col-start-2 max-md:row-start-2"
              style="color: var(--color-on-surface-variant)"
            >
              <span class="md:hidden">Climb </span>{item.climbRate}%
            </span>

            <div class="flex items-center justify-end gap-1.5 max-md:col-start-2 max-md:row-start-1">
              <span class="type-title type-num">{item.epa.toFixed(1)} pts</span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                class={`shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
                style="color: var(--color-on-surface-subtle)"
              />
            </div>
          </div>
        {/snippet}

        {#snippet detail(item)}
          <div class="space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              {#if item.reliability === 'issue'}
                <StatusPill tone="error" size="sm">Alliance risk</StatusPill>
              {:else if item.reliability === 'watch'}
                <StatusPill tone="warning" size="sm">Monitor next match</StatusPill>
              {:else}
                <span class="type-label" style="color: var(--color-on-surface)">
                  Reliability: Solid
                </span>
              {/if}
              <span class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
                {drivetrainLabels[item.drivetrain]} · Auto avg {item.autoAvg.toFixed(1)} · Climb {item.climbRate}% · {item.matches} matches (last {item.lastMatch})
              </span>
            </div>
            <p class="type-body-sm" style="color: var(--color-on-surface-variant)">
              {item.statusDetail}
            </p>
          </div>
        {/snippet}

        {#snippet empty()}
          <EmptyState
            icon={SlidersHorizontal}
            title="No ranked teams match"
            description="Reset the drivetrain filter or search term."
          />
        {/snippet}
      </DataGrid>
    </div>
  {/if}
</div>

<M3Drawer
  bind:open={notesOpen}
  title={`Qual ${matchNumber} notes · ${scoutedTeam}`}
  description="Synced locally when offline in the stands."
  hideDescriptionOnMobile
  mobileBottom
  onclose={() => {
    notesOpen = false;
  }}
>
  <M3Textarea
    label="Driver & mechanism observations"
    rows={4}
    bind:value={matchNotes}
    placeholder="Cycle speed, intake jams, defense notes…"
  />

  {#snippet footer()}
    <div class="form-actions w-full">
      <button
        type="button"
        class="btn btn-text"
        style="color: var(--color-error)"
        onclick={() => {
          matchNotes = '';
        }}
      >
        Clear
      </button>
      <div class="form-actions-end">
        <button type="button" class="btn btn-text form-actions-cancel" onclick={() => (notesOpen = false)}>
          Cancel
        </button>
        <button
          type="button"
          class="btn btn-filled"
          onclick={() => {
            notesOpen = false;
            toasts.show('Match notes saved', 'success');
          }}
        >
          Save notes
        </button>
      </div>
    </div>
  {/snippet}
</M3Drawer>
