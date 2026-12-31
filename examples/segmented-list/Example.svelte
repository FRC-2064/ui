<script lang="ts">
  import {
    Avatar,
    CodeBlock,
    SectionHeader,
    SegmentedList,
    SegmentedRow,
    StatusPill,
    StatusText,
    type AvatarTone,
    type StatusTone
  } from '$lib/index';
  import { Cpu, GitPullRequest, Plus, Wrench } from 'lucide-svelte';

  interface ActivityItem {
    id: string;
    kind: 'pr' | 'expense' | 'bot' | 'shop';
    meta: string;
    title: string;
    subtitle: string;
    metric: string;
    status: string;
    statusTone: StatusTone;
    avatar?: { name: string; tone: AvatarTone };
    expanded: boolean;
    breakdown: Array<{ label: string; value: string; mono?: boolean; num?: boolean }>;
    note?: string;
    code?: { label: string; snippet: string };
  }

  let activities = $state<ActivityItem[]>([
    {
      id: 'act-1',
      kind: 'pr',
      meta: 'FRC-2064/robot-2026 · Today, 4:18 PM',
      title: 'Swerve odometry Kalman filter tuning',
      subtitle: 'PR #142 · Maya Kowalski via Banyan',
      metric: '$1.84',
      status: 'Merged',
      statusTone: 'success',
      expanded: false,
      breakdown: [
        { label: 'Model', value: 'gemini-2.5-pro', mono: true },
        { label: 'Branch', value: 'banyan/swerve-kalman', mono: true },
        { label: 'Tokens', value: '42.6k in / 6.8k out', num: true }
      ],
      note: 'Adjusted vision standard deviations during high angular velocity turns.'
    },
    {
      id: 'act-2',
      kind: 'expense',
      meta: 'McMaster-Carr · Today, 2:05 PM',
      title: '6061 aluminum stock & #10-32 fasteners',
      subtitle: 'PO-2064-084 · Drivetrain subteam',
      metric: '$318.40',
      status: 'Pending review',
      statusTone: 'warning',
      avatar: { name: 'Devon Reyes', tone: 'violet' },
      expanded: true,
      breakdown: [
        { label: 'Account', value: 'Hack Club Bank' },
        { label: 'Budget line', value: 'Mechanical · Chassis' },
        { label: 'Items verified', value: '4 line items', num: true }
      ],
      note: 'Receipt PDF attached. Ready for treasurer approval before Wednesday cutoff.'
    },
    {
      id: 'act-3',
      kind: 'bot',
      meta: 'FRC-2064/vision-2026 · Yesterday, 7:42 PM',
      title: 'AprilTag multi-camera pose fusion',
      subtitle: 'Thread #419 · 6 tool calls · 48s',
      metric: '$0.92',
      status: 'Code PR',
      statusTone: 'info',
      avatar: { name: 'Priya Nair', tone: 'teal' },
      expanded: false,
      breakdown: [
        { label: 'Model', value: 'gemini-2.5-flash', mono: true },
        { label: 'Branch', value: 'banyan/apriltag-fusion', mono: true },
        { label: 'Checks', value: '3 / 3 passed', num: true }
      ],
      code: {
        label: 'src/vision/poseEstimator.ts',
        snippet: 'estimator.addVisionMeasurement(tagPose, timestampSec, VecBuilder.fill(0.45, 0.45, 0.9));'
      }
    },
    {
      id: 'act-4',
      kind: 'shop',
      meta: 'Shop log · Yesterday, 5:15 PM',
      title: 'Intake roller compression & bumper fit check',
      subtitle: '11 students · Fabrication bay',
      metric: '3.5 hrs',
      status: 'Logged',
      statusTone: 'neutral',
      expanded: false,
      breakdown: [
        { label: 'Attendance', value: '11 students · 2 mentors', num: true },
        { label: 'Inspection', value: 'Perimeter within 120 in', num: true },
        { label: 'Next step', value: 'Anodize side plates' }
      ]
    }
  ]);

  let loggedCount = $state(0);

  const anyExpanded = $derived(activities.some((a) => a.expanded));

  function toggleAll() {
    const next = !anyExpanded;
    for (const item of activities) {
      item.expanded = next;
    }
  }

  function logActivity() {
    loggedCount += 1;
    activities = [
      ...activities,
      {
        id: `act-new-${loggedCount}`,
        kind: 'bot',
        meta: `Shop log · Just now`,
        title: `Auto path tuning session #${loggedCount}`,
        subtitle: 'Logged inline from footer action',
        metric: '1.5 hrs',
        status: 'Logged',
        statusTone: 'teal',
        expanded: false,
        breakdown: [
          { label: 'Subsystem', value: 'Autonomous · PathPlanner' },
          { label: 'Battery', value: '12.6 V resting', num: true },
          { label: 'Runs verified', value: '6 / 6 cycles', num: true }
        ]
      }
    ];
  }
</script>

<div class="space-y-3">
  <SectionHeader
    title="Recent build & bot activity"
    subtitle="Click any row to inspect recessed cost, check, or receipt details"
    actionLabel={anyExpanded ? 'Collapse all' : 'Expand all'}
    onaction={toggleAll}
  />

  <SegmentedList ariaLabel="Recent FRC 2064 activity">
    {#each activities as item (item.id)}
      <SegmentedRow
        meta={item.meta}
        title={item.title}
        subtitle={item.subtitle}
        expandable
        bind:expanded={item.expanded}
      >
        {#snippet leading()}
          {#if item.avatar}
            <Avatar name={item.avatar.name} tone={item.avatar.tone} />
          {:else if item.kind === 'pr'}
            <span
              class="inline-grid size-10 place-items-center rounded-full"
              style="background: var(--color-teal-track); color: var(--color-on-teal-fill);"
              aria-hidden="true"
            >
              <GitPullRequest size={18} />
            </span>
          {:else if item.kind === 'shop'}
            <span
              class="inline-grid size-10 place-items-center rounded-full"
              style="background: var(--color-primary-container); color: var(--color-on-primary-container);"
              aria-hidden="true"
            >
              <Wrench size={18} />
            </span>
          {:else}
            <span
              class="inline-grid size-10 place-items-center rounded-full"
              style="background: var(--color-violet-track); color: var(--color-on-violet-fill);"
              aria-hidden="true"
            >
              <Cpu size={18} />
            </span>
          {/if}
        {/snippet}

        {#snippet trailing()}
          <div class="flex flex-col items-end gap-0.5 text-right">
            <span class="type-title type-num">{item.metric}</span>
            <StatusText
              label={item.status}
              tone={item.statusTone}
              fallback={item.meta.split(' · ')[1] ?? item.meta}
            />
          </div>
        {/snippet}

        {#snippet detail()}
          <div class="space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <StatusPill tone={item.statusTone} size="sm">{item.status}</StatusPill>
              <span class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
                {item.meta}
              </span>
            </div>

            <div class="grid gap-3 sm:grid-cols-3">
              {#each item.breakdown as field (field.label)}
                <div class="min-w-0">
                  <p class="type-label-sm" style="color: var(--color-on-surface-subtle)">
                    {field.label}
                  </p>
                  <p
                    class={`mt-0.5 truncate ${
                      field.mono
                        ? 'type-mono type-body-sm'
                        : field.num
                          ? 'type-body type-num font-medium'
                          : 'type-body font-medium'
                    }`}
                    style="color: var(--color-on-surface)"
                  >
                    {field.value}
                  </p>
                </div>
              {/each}
            </div>

            {#if item.note}
              <p class="type-body-sm" style="color: var(--color-on-surface-variant)">
                {item.note}
              </p>
            {/if}

            {#if item.code}
              <CodeBlock label={item.code.label} code={item.code.snippet} />
            {/if}
          </div>
        {/snippet}
      </SegmentedRow>
    {/each}

    {#snippet footerAction()}
      <button type="button" class="btn btn-surface w-full" onclick={logActivity}>
        <Plus size={18} aria-hidden="true" />
        <span>Log activity</span>
      </button>
    {/snippet}
  </SegmentedList>
</div>
