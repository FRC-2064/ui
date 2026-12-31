# Examples

If you're trying to figure out how to do something like sort a list of expenses, I'd start with the [Cacao example](#cacao-composite-preview). If you just want to see how one component works, the smaller examples are further down the page.

Run `npm run dev` from the root of this repo and open [the demo](http://localhost:5174) to try these out. The screenshots come from the same files linked below each example. We use `$lib` here so we can edit the components as we go. The snippets use `@frc2064/ui` so you can copy them into your app.

We [generate this page](../CONTRIBUTING.md#updating-the-screenshots) from the examples and [index.json](index.json). Make changes there so they stick around the next time we take screenshots.

- [Cacao composite preview](#cacao-composite-preview) — Balances bento, filter bar, and responsive segmented DataGrid for FRC 2064 finance & operations.
- [Banyan composite preview](#banyan-composite-preview) — Mission control ring gauge, 14-day capsule bars, student cap range meters, system status tiles, and expandable activity stream.
- [Monstera mobile scouting preview](#monstera-mobile-scouting-preview) — Phone-first scouting workflow with compact PageHeader, responsive SegmentedToggle tabs, FilterDrawer bottom sheet, Directory cards-to-list, ActionMenu, and sticky mobile action bar.
- [Dashboard landscapes](#dashboard-landscapes) — Team 2064 projects are always named after tropical plants or jungle flora, each pairing a responsive botanical landscape with a circular mark drawn from the same scene.
- [Type](#type) — Sentence-case Google Sans Flex hierarchy, tabular figures, and JetBrains Mono for code.
- [Buttons](#buttons) — Seven tonal emphasis levels, press corner-morph physics, and icon buttons.
- [Status text & pills](#status-text--pills) — Subtle Focus-default StatusText for dense lists alongside filled StatusPill badges for details and blockers.
- [Surfaces & hero band](#surfaces--hero-band) — Borderless tonal card layering and ambient domain-tinted HeroBand transitions.
- [Segmented list](#segmented-list) — Google Health stacked rows (20px outer / 4px inner / 3px gap) with expandable detail and trailing pill CTA.
- [Responsive DataGrid & filters](#responsive-datagrid--filters) — Borderless sortable multi-column segmented grid replacing bordered tables, paired with FilterBar and FilterPopover.
- [Metrics, rings & sparklines](#metrics-rings--sparklines) — Bento KPI tiles, filled progress cards, circular ring gauges, status tiles, and proportion ribbons with Google Health load-in motion.
- [Range meters & capsule bars](#range-meters--capsule-bars) — Target-zone range meters for caps/headroom and stacked pill bar charts with staggered sweep-in and goal-met badges.
- [Controls & feedback](#controls--feedback) — M3 Expressive switches, checkboxes, banners, avatars, copyable code blocks, wavy dividers, empty states, and FAB.
- [Inputs](#inputs) — Filled tonal M3Input, M3Select, and M3Textarea with helper and validation states.
- [Page header](#page-header) — Calm sentence-case display title, stat line, and actions slot.
- [Segmented toggle](#segmented-toggle) — A two-or-more-way switch with a spring-driven sliding pill.
- [Modal and drawer](#modal-and-drawer) — Borderless 28px overlays with built-in focus trapping, Escape dismissal, and asymmetric M3E motion.
- [Toasts](#toasts) — A queue, not a stack: one snackbar at a time.
- [Theme controls](#theme-controls) — ThemeToggle and ThemePicker, both driven by your own per-app store.
- [Motion](#motion) — Shared M3 Expressive spatial and effects easings on a reordering segmented list.
- [App shell](#app-shell) — Borderless SiteHeader on desktop, BottomNav on phones.
- [Scroll to top](#scroll-to-top) — Back-to-top FAB for long list views.

## Cacao composite preview

Balances bento, filter bar, and responsive segmented DataGrid for FRC 2064 finance & operations.

![Cacao composite preview](cacao-preview/preview.png)

```svelte
<script lang="ts">
  import {
    DataGrid,
    EmptyState,
    FilterBar,
    FilterPopover,
    M3Input,
    M3Modal,
    M3Select,
    MetricTile,
    LandscapeBand,
    ProgressTile,
    Sparkline,
    StatusPill,
    StatusText,
    WavyDivider,
    toasts,
    type DataGridColumn,
    type FilterOption,
    type SelectOption,
    type SparklinePoint,
    type StatusTone
  } from '@frc2064/ui';
  import { Award, Check, ChevronDown, Plus, Receipt, RefreshCw, RotateCcw } from 'lucide-svelte';

  type ExpenseStatus = 'pending' | 'approved' | 'cleared';
  type ExpenseSource = 'logged' | 'bank';

  interface Expense {
    id: string;
    title: string;
    vendor: string;
    category: string;
    status: ExpenseStatus;
    source: ExpenseSource;
    amount: number;
    dateLabel: string;
    orderNumber: string;
    paymentMethod: string;
    grant: string;
    requestedBy: string;
    notes: string;
  }

  const statusMeta: Record<ExpenseStatus, { label: string; tone: StatusTone; rank: number }> = {
    pending: { label: 'Pending review', tone: 'warning', rank: 0 },
    approved: { label: 'Approved', tone: 'info', rank: 1 },
    cleared: { label: 'Cleared', tone: 'success', rank: 2 }
  };

  const hcbTrend: SparklinePoint[] = [
    { label: 'M', value: 15940 },
    { label: 'T', value: 15750 },
    { label: 'W', value: 15480 },
    { label: 'T', value: 15480 },
    { label: 'F', value: 15210 },
    { label: 'S', value: 14990 },
    { label: 'S', value: 14820, active: true }
  ];

  const columns: DataGridColumn[] = [
    { key: 'title', label: 'Item & vendor', sortable: true },
    { key: 'category', label: 'Category', hideBelowMd: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true }
  ];

  const categoryOptions: SelectOption[] = [
    { value: 'Drivetrain', label: 'Drivetrain' },
    { value: 'Structure', label: 'Structure' },
    { value: 'Manipulator', label: 'Manipulator' },
    { value: 'Controls & vision', label: 'Controls & vision' },
    { value: 'Bumpers & safety', label: 'Bumpers & safety' }
  ];

  const grantOptions: SelectOption[] = [
    { value: 'FIRST Robotics Build Grant', label: 'FIRST Robotics Build Grant' },
    { value: 'Region 15 STEM Equipment', label: 'Region 15 STEM Equipment' },
    { value: 'Argosy Foundation Grant', label: 'Argosy Foundation Grant' },
    { value: 'Unassigned', label: 'Unassigned' }
  ];

  let expenses = $state<Expense[]>([
    {
      id: 'exp-kraken',
      title: 'CTRE Kraken X60 Motors',
      vendor: 'Cross The Road Electronics',
      category: 'Drivetrain',
      status: 'pending',
      source: 'logged',
      amount: 879.96,
      dateLabel: 'Nov 29',
      orderNumber: 'CTRE-84192',
      paymentMethod: 'Hack Club Bank · Virtual card ••4821',
      grant: 'FIRST Robotics Build Grant',
      requestedBy: 'Maya K.',
      notes: '4× Kraken X60 brushless motors for the 2027 competition swerve modules.'
    },
    {
      id: 'exp-tube',
      title: '6061 Aluminum Box Tube',
      vendor: 'McMaster-Carr',
      category: 'Structure',
      status: 'approved',
      source: 'logged',
      amount: 412.4,
      dateLabel: 'Nov 27',
      orderNumber: 'MCM-5920441',
      paymentMethod: 'Region 15 PO · #PO-2026-118',
      grant: 'Region 15 STEM Equipment',
      requestedBy: 'Devon R.',
      notes: '2×1" 0.090-wall 6061-T6 tubing in 6 ft lengths for elevator stages.'
    },
    {
      id: 'exp-vortex',
      title: 'REV NEO Vortex',
      vendor: 'REV Robotics',
      category: 'Manipulator',
      status: 'cleared',
      source: 'logged',
      amount: 269.97,
      dateLabel: 'Nov 24',
      orderNumber: 'REV-310884',
      paymentMethod: 'Hack Club Bank · Card ••1042',
      grant: 'Argosy Foundation Grant',
      requestedBy: 'Alex T.',
      notes: '3× NEO Vortex motors paired with SPARK Flex controllers for the intake.'
    },
    {
      id: 'exp-limelight',
      title: 'Limelight 3G Mount Kit',
      vendor: 'Limelight Vision',
      category: 'Controls & vision',
      status: 'pending',
      source: 'bank',
      amount: 449.0,
      dateLabel: 'Nov 22',
      orderNumber: 'LLV-20649',
      paymentMethod: 'Hack Club Bank · Auto-imported swipe',
      grant: 'Unassigned',
      requestedBy: 'HCB bank feed',
      notes: 'Cleared on HCB card feed; awaiting student receipt upload and grant tag.'
    },
    {
      id: 'exp-bumpers',
      title: 'AndyMark Bumpers Fabric',
      vendor: 'AndyMark',
      category: 'Bumpers & safety',
      status: 'cleared',
      source: 'bank',
      amount: 186.5,
      dateLabel: 'Nov 18',
      orderNumber: 'AM-774302',
      paymentMethod: 'Hack Club Bank · Card ••1042',
      grant: 'FIRST Robotics Build Grant',
      requestedBy: 'Samira P.',
      notes: 'Red and blue 1000D Cordura fabric plus heat-transfer 2064 team numbers.'
    }
  ]);

  let statusFilter = $state<string>('all');
  let sourceFilter = $state<'all' | ExpenseSource>('all');
  let sourcePopoverOpen = $state(false);
  let query = $state('');
  let sortBy = $state<string | undefined>(undefined);
  let sortDir = $state<'asc' | 'desc'>('desc');
  let expandedKey = $state<string | null>(null);
  let bankStatus = $state('Live synced');

  let newRequestOpen = $state(false);
  let draftTitle = $state('');
  let draftVendor = $state('');
  let draftAmount = $state('');
  let draftCategory = $state('Drivetrain');
  let draftGrant = $state('FIRST Robotics Build Grant');
  let draftError = $state('');

  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  });

  function formatUsd(amount: number): string {
    return currency.format(amount);
  }

  const sourceScoped = $derived(
    sourceFilter === 'all' ? expenses : expenses.filter((item) => item.source === sourceFilter)
  );

  const statusOptions = $derived<FilterOption[]>([
    { value: 'all', label: 'All', count: sourceScoped.length },
    {
      value: 'pending',
      label: 'Pending review',
      count: sourceScoped.filter((item) => item.status === 'pending').length,
      tone: 'warning'
    },
    {
      value: 'approved',
      label: 'Approved',
      count: sourceScoped.filter((item) => item.status === 'approved').length
    },
    {
      value: 'cleared',
      label: 'Cleared',
      count: sourceScoped.filter((item) => item.status === 'cleared').length
    }
  ]);

  const sourceOptions = $derived<Array<{ value: 'all' | ExpenseSource; label: string; count: number }>>([
    { value: 'all', label: 'All sources', count: expenses.length },
    {
      value: 'logged',
      label: 'Logged',
      count: expenses.filter((item) => item.source === 'logged').length
    },
    {
      value: 'bank',
      label: 'Bank only',
      count: expenses.filter((item) => item.source === 'bank').length
    }
  ]);

  const filteredExpenses = $derived.by(() => {
    const needle = query.trim().toLowerCase();
    const list = sourceScoped.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!needle) return true;
      return (
        item.title.toLowerCase().includes(needle) ||
        item.vendor.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle) ||
        item.orderNumber.toLowerCase().includes(needle) ||
        item.grant.toLowerCase().includes(needle)
      );
    });

    if (!sortBy) return list;

    const dir = sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortBy === 'amount') return (a.amount - b.amount) * dir;
      if (sortBy === 'status') return (statusMeta[a.status].rank - statusMeta[b.status].rank) * dir;
      return a.title.localeCompare(b.title) * dir;
    });
  });

  function syncBank() {
    bankStatus = 'Synced just now';
    toasts.show('Hack Club Bank synced · balances verified', 'success');
  }

  function updateExpenseStatus(id: string, nextStatus: ExpenseStatus) {
    expenses = expenses.map((item) => (item.id === id ? { ...item, status: nextStatus } : item));
    toasts.show(`Marked as ${statusMeta[nextStatus].label.toLowerCase()}`, 'success');
  }

  function resetFilters() {
    statusFilter = 'all';
    sourceFilter = 'all';
    query = '';
  }

  function openNewRequest() {
    draftError = '';
    newRequestOpen = true;
  }

  function submitNewRequest(e: SubmitEvent) {
    e.preventDefault();
    const parsedAmount = Number(draftAmount);
    if (!draftTitle.trim() || !draftVendor.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      draftError = 'Enter an item title, vendor, and amount greater than $0.';
      return;
    }

    const id = `exp-${Date.now()}`;
    const orderNum = `REQ-${String(expenses.length + 2065)}`;
    const nextItem: Expense = {
      id,
      title: draftTitle.trim(),
      vendor: draftVendor.trim(),
      category: draftCategory,
      status: 'pending',
      source: 'logged',
      amount: parsedAmount,
      dateLabel: 'Today',
      orderNumber: orderNum,
      paymentMethod: 'Hack Club Bank · Pending card issue',
      grant: draftGrant,
      requestedBy: 'Student lead',
      notes: 'Submitted from Cacao preview request drawer.'
    };

    expenses = [nextItem, ...expenses];
    if (statusFilter !== 'all' && statusFilter !== 'pending') statusFilter = 'all';
    if (sourceFilter === 'bank') sourceFilter = 'all';
    expandedKey = id;

    draftTitle = '';
    draftVendor = '';
    draftAmount = '';
    draftError = '';
    newRequestOpen = false;
    toasts.show(`Logged ${nextItem.title} for mentor review`, 'success');
  }
</script>

<div class="space-y-6">
  <LandscapeBand
    title="Expenses & balances"
    variant="cacao"
    description="$21,230 across 2 accounts · 2026–2027 season"
  >
    <div class="flex flex-wrap items-center gap-2">
      <button type="button" class="btn btn-tonal" onclick={syncBank}>
        <RefreshCw size={16} aria-hidden="true" />
        <span>Sync bank</span>
      </button>
      <button type="button" class="btn btn-filled" onclick={openNewRequest}>
        <Plus size={18} aria-hidden="true" />
        <span>New request</span>
      </button>
    </div>
  </LandscapeBand>

  <div class="grid gap-3 sm:grid-cols-3">
    <MetricTile
      label="Hack Club Bank"
      value="$14,820"
      note={bankStatus}
    >
      {#snippet chart()}
        <Sparkline points={hcbTrend} tone="success" height={48} />
      {/snippet}
    </MetricTile>

    <MetricTile
      label="Region 15 account"
      value="$6,410"
      note="District PO reserve · Verified Nov 28"
    />

    <ProgressTile
      label="Season grants goal"
      value="$18.4k / $27k"
      subtitle="68% awarded · 3 active"
      percent={68}
      tone="teal"
      icon={Award}
    />
  </div>

  <WavyDivider label="Expenses ledger" />

  <div class="space-y-4">
    <FilterBar
      options={statusOptions}
      bind:value={statusFilter}
      bind:search={query}
      showSearch
      searchPlaceholder="Search item, vendor, or order…"
    >
      {#snippet trailing()}
        <FilterPopover
          label="Source"
          activeCount={sourceFilter === 'all' ? 0 : 1}
          onclear={() => {
            sourceFilter = 'all';
          }}
          bind:open={sourcePopoverOpen}
        >
          <p class="type-label" style="color: var(--color-on-surface-variant)">
            Transaction source
          </p>
          <div class="flex flex-wrap gap-1.5" role="group" aria-label="Filter by source">
            {#each sourceOptions as opt (opt.value)}
              <button
                type="button"
                class="filter-chip"
                aria-pressed={sourceFilter === opt.value}
                onclick={() => {
                  sourceFilter = opt.value;
                }}
              >
                <span>{opt.label}</span>
                <span class="type-label-sm type-num opacity-75">{opt.count}</span>
              </button>
            {/each}
          </div>
          <p class="type-body-sm" style="color: var(--color-on-surface-subtle)">
            Logged items come from student requests; bank-only rows are unmatched HCB card swipes.
          </p>
        </FilterPopover>
      {/snippet}
    </FilterBar>

    <DataGrid
      {columns}
      rows={filteredExpenses}
      rowKey={(item) => item.id}
      gridTemplate="minmax(0, 2.2fr) minmax(0, 1fr) 150px 128px"
      bind:sortBy
      bind:sortDir
      bind:expandedKey
      ariaLabel="Team expenses ledger"
    >
      {#snippet row(item, { expanded })}
        <div class="min-w-0">
          <p class="type-title truncate">{item.title}</p>
          <p class="type-body-sm type-num truncate" style="color: var(--color-on-surface-variant)">
            {item.vendor} · {item.source === 'logged' ? 'Logged' : 'Bank only'}
          </p>
        </div>

        <span
          class="type-body-sm hidden truncate md:block"
          style="color: var(--color-on-surface-variant)"
        >
          {item.category}
        </span>

        <div class="flex items-center">
          <StatusText
            label={statusMeta[item.status].label}
            tone={statusMeta[item.status].tone}
            fallback={item.dateLabel}
          />
        </div>

        <div class="flex items-center justify-between gap-2 md:justify-end">
          <span class="type-title type-num">{formatUsd(item.amount)}</span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            class={`shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
            style="color: var(--color-on-surface-subtle)"
          />
        </div>
      {/snippet}

      {#snippet detail(item, { close })}
        <div class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <StatusPill tone={statusMeta[item.status].tone} size="sm">
              {statusMeta[item.status].label}
            </StatusPill>
            <span class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
              {item.dateLabel} · Requested by {item.requestedBy}
            </span>
          </div>

          <dl class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div class="min-w-0">
              <dt class="type-label-sm" style="color: var(--color-on-surface-subtle)">Vendor</dt>
              <dd class="type-body mt-0.5 truncate font-medium">{item.vendor}</dd>
            </div>
            <div class="min-w-0">
              <dt class="type-label-sm" style="color: var(--color-on-surface-subtle)">Order number</dt>
              <dd class="type-body type-mono type-num mt-0.5 truncate">{item.orderNumber}</dd>
            </div>
            <div class="min-w-0">
              <dt class="type-label-sm" style="color: var(--color-on-surface-subtle)">Payment method</dt>
              <dd class="type-body type-num mt-0.5 truncate">{item.paymentMethod}</dd>
            </div>
            <div class="min-w-0">
              <dt class="type-label-sm" style="color: var(--color-on-surface-subtle)">Linked grant</dt>
              <dd class="type-body mt-0.5 truncate" style="color: var(--color-on-surface-variant)">
                {item.grant}
              </dd>
            </div>
          </dl>

          <p class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
            {item.notes}
          </p>

          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
              {#if item.status === 'pending'}
                <button
                  type="button"
                  class="btn btn-sm btn-filled"
                  onclick={() => updateExpenseStatus(item.id, 'approved')}
                >
                  <Check size={14} aria-hidden="true" />
                  <span>Approve request</span>
                </button>
                <button
                  type="button"
                  class="btn btn-sm btn-tonal"
                  onclick={() => updateExpenseStatus(item.id, 'cleared')}
                >
                  <span>Mark cleared</span>
                </button>
              {:else if item.status === 'approved'}
                <button
                  type="button"
                  class="btn btn-sm btn-tonal"
                  onclick={() => updateExpenseStatus(item.id, 'cleared')}
                >
                  <Check size={14} aria-hidden="true" />
                  <span>Mark cleared</span>
                </button>
                <button
                  type="button"
                  class="btn btn-sm btn-secondary"
                  onclick={() => updateExpenseStatus(item.id, 'pending')}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Move to review</span>
                </button>
              {:else}
                <button
                  type="button"
                  class="btn btn-sm btn-secondary"
                  onclick={() => updateExpenseStatus(item.id, 'pending')}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Reopen review</span>
                </button>
              {/if}
            </div>

            <button type="button" class="btn btn-sm btn-text" onclick={close}>
              Close details
            </button>
          </div>
        </div>
      {/snippet}

      {#snippet empty()}
        <EmptyState
          icon={Receipt}
          title="No matching expenses"
          description="Try clearing your search query or switching status and source filters."
        >
          {#snippet action()}
            <button type="button" class="btn btn-tonal" onclick={resetFilters}>
              Reset filters
            </button>
          {/snippet}
        </EmptyState>
      {/snippet}

      {#snippet footerAction()}
        <button type="button" class="btn btn-surface w-full" onclick={openNewRequest}>
          <Plus size={18} aria-hidden="true" />
          <span>New expense request</span>
        </button>
      {/snippet}
    </DataGrid>
  </div>
</div>

<M3Modal
  bind:open={newRequestOpen}
  title="New expense request"
  description="Log an FRC 2064 part or material purchase for mentor review."
  maxWidth="md"
  onclose={() => {
    newRequestOpen = false;
  }}
>
  <form class="space-y-4" onsubmit={submitNewRequest}>
    <M3Input
      label="Item title"
      placeholder="e.g. WCP GreyT Swivel Mounts"
      bind:value={draftTitle}
      required
    />

    <div class="grid gap-3 sm:grid-cols-2">
      <M3Input
        label="Vendor"
        placeholder="e.g. WestCoast Products"
        bind:value={draftVendor}
        required
      />
      <M3Input
        label="Amount (USD)"
        type="number"
        min={0.01}
        step="0.01"
        placeholder="145.00"
        bind:value={draftAmount}
        required
      />
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      <M3Select label="Category" options={categoryOptions} bind:value={draftCategory} />
      <M3Select label="Linked grant" options={grantOptions} bind:value={draftGrant} />
    </div>

    {#if draftError}
      <p class="field-error">{draftError}</p>
    {/if}

    <div class="flex flex-wrap items-center justify-end gap-2 pt-2">
      <button
        type="button"
        class="btn btn-text"
        onclick={() => {
          newRequestOpen = false;
        }}
      >
        Cancel
      </button>
      <button type="submit" class="btn btn-filled">
        <Plus size={16} aria-hidden="true" />
        <span>Submit request</span>
      </button>
    </div>
  </form>
</M3Modal>
```

[cacao-preview/Example.svelte](cacao-preview/Example.svelte)

## Banyan composite preview

Mission control ring gauge, 14-day capsule bars, student cap range meters, system status tiles, and expandable activity stream.

![Banyan composite preview](banyan-preview/preview.png)

```svelte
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
  } from '@frc2064/ui';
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
```

[banyan-preview/Example.svelte](banyan-preview/Example.svelte)

## Monstera mobile scouting preview

Phone-first scouting workflow with compact PageHeader, responsive SegmentedToggle tabs, FilterDrawer bottom sheet, Directory cards-to-list, ActionMenu, and sticky mobile action bar.

![Monstera mobile scouting preview](mobile-scouting/preview.png)

```svelte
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
  } from '@frc2064/ui';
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
```

[mobile-scouting/Example.svelte](mobile-scouting/Example.svelte)

## Dashboard landscapes

Team 2064 projects are always named after tropical plants or jungle flora, each pairing a responsive botanical landscape with a circular mark drawn from the same scene.

![Dashboard landscapes](landscapes/preview.png)

```svelte
<script lang="ts">
  import { LandscapeBand, LandscapeMark } from '@frc2064/ui';

  const apps = [
    { variant: 'heliconia', title: 'Heliconia', description: 'UI component library and design system' },
    { variant: 'canopy', title: 'Canopy', description: 'Discord bot and calendar sync' },
    { variant: 'cacao', title: 'Cacao', description: 'Income and expenses' },
    { variant: 'bromeliad', title: 'Bromeliad', description: 'Robot recording' },
    { variant: 'kapok', title: 'Kapok', description: 'Pit operations and transfers' },
    { variant: 'monstera', title: 'Monstera', description: 'Match scouting and team analysis' },
    { variant: 'liana', title: 'Liana', description: 'Robot controls and telemetry' },
    { variant: 'banyan', title: 'Banyan', description: 'Code reviews and agent activity' }
  ] as const;
</script>

<div class="space-y-3">
  {#each apps as app (app.variant)}
    <div class="flex items-center gap-3 sm:gap-6">
      <LandscapeMark variant={app.variant} size={56} />
      <LandscapeBand {...app} class="min-w-0 flex-1" />
    </div>
  {/each}
</div>
```

[landscapes/Example.svelte](landscapes/Example.svelte)

## Type

Sentence-case Google Sans Flex hierarchy, tabular figures, and JetBrains Mono for code.

![Type](type/preview.png)

```svelte
<script lang="ts">
  import { TeamWordmark } from '@frc2064/ui';
</script>

<!-- Sentence-case Google Sans Flex scale. JetBrains Mono is reserved for code/IDs. -->
<div class="space-y-2">
  <div class="flex items-center gap-3 pb-1">
    <TeamWordmark />
    <span class="type-body-sm" style="color: var(--color-on-surface-variant)">
      Brand lockup only — Panther Red (#CD2030) never appears on UI controls
    </span>
  </div>

  <p class="type-metric-hero">$32,480</p>
  <p class="type-metric">1,312 <span class="type-body" style="color: var(--color-on-surface-variant)">steps</span></p>
  <p class="type-display">Page display heading</p>
  <p class="type-headline">Section headline</p>
  <p class="type-title-lg">Featured title</p>
  <p class="type-title">Row or card title</p>
  <p class="type-body">Body copy in Google Sans Flex for readable paragraphs and table details.</p>
  <p class="type-body-sm" style="color: var(--color-on-surface-variant)">Secondary metadata and helper copy</p>
  <div class="flex flex-wrap items-center gap-4 pt-1">
    <span class="type-label">UI Label</span>
    <span class="type-label-sm" style="color: var(--color-on-surface-variant)">Small pill label</span>
    <span class="type-num type-title">1,234.56</span>
    <code class="type-mono type-body-sm" style="color: var(--color-primary)">banyan/thread-428</code>
  </div>
</div>
```

[type/Example.svelte](type/Example.svelte)

## Buttons

Seven tonal emphasis levels, press corner-morph physics, and icon buttons.

![Buttons](buttons/preview.png)

```svelte
<script lang="ts">
  import { Pencil, Plus, Play, History } from 'lucide-svelte';
</script>

<div class="flex flex-wrap items-center gap-2">
  <button type="button" class="btn btn-filled">
    <Plus size={18} />
    <span>Filled CTA</span>
  </button>
  <button type="button" class="btn btn-tonal">
    <Play size={16} />
    <span>Tonal hero</span>
  </button>
  <button type="button" class="btn btn-surface">Surface pill</button>
  <button type="button" class="btn btn-secondary">Secondary</button>
  <button type="button" class="btn btn-text">Text link</button>
  <button type="button" class="btn btn-danger">Danger</button>
  <button type="button" class="btn btn-subtle">
    <History size={16} />
    <span>Subtle utility</span>
  </button>
  <button type="button" class="btn btn-filled" disabled>Disabled</button>
</div>

<div class="mt-3 flex flex-wrap items-center gap-2">
  <button type="button" class="btn btn-tonal btn-sm">Small</button>
  <button type="button" class="btn btn-filled btn-lg">Large</button>

  <!-- Icon-only buttons always carry title + aria-label. -->
  <button type="button" class="icon-btn" title="Edit" aria-label="Edit">
    <Pencil size={18} />
  </button>
  <button type="button" class="icon-btn icon-btn-tonal" title="Edit" aria-label="Edit">
    <Pencil size={18} />
  </button>
  <button type="button" class="icon-btn icon-btn-filled" title="Edit" aria-label="Edit">
    <Pencil size={18} />
  </button>
  <button type="button" class="icon-btn icon-btn-sm" title="Edit" aria-label="Edit">
    <Pencil size={16} />
  </button>
</div>
```

[buttons/Example.svelte](buttons/Example.svelte)

## Status text & pills

Subtle Focus-default StatusText for dense lists alongside filled StatusPill badges for details and blockers.

![Status text & pills](chips/preview.png)

```svelte
<script lang="ts">
  import { StatusPill, StatusText, Card } from '@frc2064/ui';
  import { Check, AlertTriangle, Sparkles } from 'lucide-svelte';
</script>

<div class="space-y-4">
  <Card padding="sm" class="space-y-3">
    <p class="type-label" style="color: var(--color-on-surface-variant)">
      StatusText — Focus default for dense lists (only warnings and errors pull color)
    </p>
    <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
      <StatusText label="Cleared" tone="success" fallback="Nov 24" />
      <StatusText label="Pending review" tone="warning" fallback="Nov 26" />
      <StatusText label="Sync failed" tone="error" fallback="2 min ago" />
      <StatusText label="Online" tone="success" />
    </div>

    <p class="type-label pt-1" style="color: var(--color-on-surface-variant)">
      Inline mode — audits and side-by-side status comparison
    </p>
    <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
      <StatusText label="Cleared" tone="success" mode="inline" />
      <StatusText label="In transit" tone="info" mode="inline" />
      <StatusText label="Missing receipt" tone="warning" mode="inline" />
      <StatusText label="Rejected" tone="error" mode="inline" />
    </div>
  </Card>

  <div class="space-y-2">
    <p class="type-label" style="color: var(--color-on-surface-variant)">
      StatusPill — reserved for expanded row details and consequential blockers
    </p>
    <div class="flex flex-wrap items-center gap-2">
      <StatusPill tone="success" icon={Check}>In range</StatusPill>
      <StatusPill tone="warning" icon={AlertTriangle}>Near cap</StatusPill>
      <StatusPill tone="error">Over limit</StatusPill>
      <StatusPill tone="info" icon={Sparkles}>Code PR</StatusPill>
      <StatusPill tone="primary">Approved</StatusPill>
      <StatusPill tone="teal">Active</StatusPill>
      <StatusPill tone="violet">Grant</StatusPill>
      <StatusPill tone="neutral-canvas">On canvas</StatusPill>
      <StatusPill tone="success" size="sm">Small</StatusPill>
    </div>

    <!-- Inside a card, neutral pills automatically recess to surface canvas tone. -->
    <Card padding="sm" class="flex flex-wrap items-center gap-2">
      <span class="type-body-sm" style="color: var(--color-on-surface-variant)">Inside a card:</span>
      <StatusPill tone="neutral" size="sm">44 left</StatusPill>
      <StatusPill tone="neutral" size="sm">No data</StatusPill>
      <StatusPill tone="warning" size="sm">Awaiting approval</StatusPill>
    </Card>
  </div>
</div>
```

[chips/Example.svelte](chips/Example.svelte)

## Surfaces & hero band

Borderless tonal card layering and ambient domain-tinted HeroBand transitions.

![Surfaces & hero band](surfaces/preview.png)

```svelte
<script lang="ts">
  import { Card, HeroBand, SectionHeader, StatusPill } from '@frc2064/ui';
</script>

<div class="space-y-4">
  <!-- Zero borders, zero card shadows: depth comes purely from tonal stepping. -->
  <div class="grid gap-3 sm:grid-cols-4">
    <Card padding="md">
      <p class="type-title">Default card</p>
      <p class="type-body-sm mt-1" style="color: var(--color-on-surface-variant)">surface-container</p>
    </Card>
    <Card variant="tinted" padding="md">
      <p class="type-title">Tinted card</p>
      <p class="type-body-sm mt-1" style="color: var(--color-on-surface-variant)">container-high</p>
    </Card>
    <Card padding="md">
      <p class="type-title mb-2">Nested well</p>
      <Card variant="recessed" padding="sm">
        <p class="type-body-sm" style="color: var(--color-on-surface-variant)">Recessed chart bed</p>
      </Card>
    </Card>
    <Card interactive padding="md" onclick={() => {}}>
      <p class="type-title">Interactive</p>
      <p class="type-body-sm mt-1" style="color: var(--color-on-surface-variant)">Hover tint + press morph</p>
    </Card>
  </div>

  <HeroBand tone="violet" class="rounded-[24px] overflow-hidden">
    <div class="flex items-center justify-between gap-3">
      <div>
        <p class="type-headline">Ambient hero band</p>
        <p class="type-body-sm mt-0.5" style="color: var(--color-on-surface-variant)">
          Domain-tinted backdrop curving seamlessly into the main canvas sheet
        </p>
      </div>
      <StatusPill tone="violet">2026–2027</StatusPill>
    </div>

    {#snippet sheet()}
      <SectionHeader title="Sheet content" actionLabel="See all" />
      <p class="type-body-sm" style="color: var(--color-on-surface-variant)">
        Cards and segmented lists live cleanly inside the curved surface sheet.
      </p>
    {/snippet}
  </HeroBand>
</div>
```

[surfaces/Example.svelte](surfaces/Example.svelte)

## Segmented list

Google Health stacked rows (20px outer / 4px inner / 3px gap) with expandable detail and trailing pill CTA.

![Segmented list](segmented-list/preview.png)

```svelte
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
  } from '@frc2064/ui';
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
```

[segmented-list/Example.svelte](segmented-list/Example.svelte)

## Responsive DataGrid & filters

Borderless sortable multi-column segmented grid replacing bordered tables, paired with FilterBar and FilterPopover.

![Responsive DataGrid & filters](data-grid/preview.png)

```svelte
<script lang="ts">
  import {
    Avatar,
    Checkbox,
    DataGrid,
    EmptyState,
    FilterBar,
    FilterPopover,
    StatusPill,
    StatusText,
    type DataGridColumn,
    type FilterOption,
    type StatusTone
  } from '@frc2064/ui';
  import { ChevronDown, Receipt, RotateCcw } from 'lucide-svelte';

  type LedgerStatus = 'cleared' | 'pending' | 'grant';

  interface LedgerEntry {
    id: string;
    name: string;
    vendor: string;
    category: string;
    status: LedgerStatus;
    statusLabel: string;
    statusTone: StatusTone;
    amount: number;
    isGrant?: boolean;
    account: string;
    reference: string;
    date: string;
    requester: string;
    needsMentor: boolean;
    note: string;
  }

  const entries: LedgerEntry[] = [
    {
      id: 'exp-1',
      name: 'Swerve X2i modules (set of 4)',
      vendor: 'WestCoast Products',
      category: 'Drivetrain',
      status: 'cleared',
      statusLabel: 'Cleared',
      statusTone: 'success',
      amount: 1596,
      account: 'Hack Club Bank',
      reference: 'PO-2064-071',
      date: 'Nov 18, 2026',
      requester: 'Maya Kowalski',
      needsMentor: false,
      note: 'Competition chassis drive kit; tracking delivered to shop bay.'
    },
    {
      id: 'exp-2',
      name: 'RTX Innovation & Robotics Grant',
      vendor: 'RTX Corporation',
      category: 'Season grants',
      status: 'grant',
      statusLabel: 'Grant',
      statusTone: 'violet',
      amount: 6000,
      isGrant: true,
      account: 'Region 15 account',
      reference: 'GRT-2026-04',
      date: 'Nov 14, 2026',
      requester: 'Coach Alvarez',
      needsMentor: false,
      note: 'Annual STEM partner award designated for regional entry and hardware.'
    },
    {
      id: 'exp-3',
      name: 'Limelight 3G vision camera',
      vendor: 'Limelight Vision',
      category: 'Electronics',
      status: 'pending',
      statusLabel: 'Pending review',
      statusTone: 'warning',
      amount: 449,
      account: 'Hack Club Bank',
      reference: 'PO-2064-082',
      date: 'Nov 24, 2026',
      requester: 'Priya Nair',
      needsMentor: true,
      note: 'Rear AprilTag camera for multi-tag localization during autonomous.'
    },
    {
      id: 'exp-4',
      name: 'CNC polycarbonate & gusset stock',
      vendor: 'McMaster-Carr',
      category: 'Intake & climber',
      status: 'cleared',
      statusLabel: 'Cleared',
      statusTone: 'success',
      amount: 214.8,
      account: 'Hack Club Bank',
      reference: 'PO-2064-079',
      date: 'Nov 21, 2026',
      requester: 'Devon Reyes',
      needsMentor: false,
      note: '0.25 in polycarbonate sheets and #10-32 Nylock hardware pack.'
    },
    {
      id: 'exp-5',
      name: 'NE District Hartford registration',
      vendor: 'FIRST Robotics',
      category: 'Competition',
      status: 'pending',
      statusLabel: 'Pending review',
      statusTone: 'warning',
      amount: 3000,
      account: 'Region 15 account',
      reference: 'INV-FRC-2064',
      date: 'Nov 26, 2026',
      requester: 'Elena Park',
      needsMentor: true,
      note: 'District Week 3 event fee awaiting district office purchase order.'
    },
    {
      id: 'exp-6',
      name: 'NASA Robotics Alliance Grant',
      vendor: 'NASA / FIRST',
      category: 'Season grants',
      status: 'grant',
      statusLabel: 'Grant',
      statusTone: 'violet',
      amount: 5000,
      isGrant: true,
      account: 'Region 15 account',
      reference: 'GRT-2026-01',
      date: 'Oct 29, 2026',
      requester: 'Coach Alvarez',
      needsMentor: false,
      note: 'Sustaining team grant applied directly to 2026 season registration.'
    }
  ];

  const categories = ['All', 'Drivetrain', 'Electronics', 'Intake & climber', 'Competition', 'Season grants'];

  let statusFilter = $state('all');
  let query = $state('');
  let categoryFilter = $state('All');
  let largeOnly = $state(false);
  let mentorOnly = $state(false);
  let popoverOpen = $state(false);
  let sortBy = $state<string | undefined>('amount');
  let sortDir = $state<'asc' | 'desc'>('desc');
  let expandedKey = $state<string | null>(null);

  const secondaryFilterCount = $derived(
    (categoryFilter !== 'All' ? 1 : 0) + (largeOnly ? 1 : 0) + (mentorOnly ? 1 : 0)
  );

  const statusOptions = $derived<FilterOption[]>([
    { value: 'all', label: 'All', count: entries.length },
    {
      value: 'cleared',
      label: 'Cleared',
      count: entries.filter((e) => e.status === 'cleared').length
    },
    {
      value: 'pending',
      label: 'Pending',
      count: entries.filter((e) => e.status === 'pending').length,
      tone: 'warning'
    },
    {
      value: 'grant',
      label: 'Grants',
      count: entries.filter((e) => e.status === 'grant').length
    }
  ]);

  const columns: DataGridColumn[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'category', label: 'Category', sortable: true, hideBelowMd: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true }
  ];

  const filteredRows = $derived.by(() => {
    const q = query.trim().toLowerCase();
    const list = entries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (largeOnly && item.amount < 500) return false;
      if (mentorOnly && !item.needsMentor) return false;
      if (q) {
        const haystack =
          `${item.name} ${item.vendor} ${item.category} ${item.reference} ${item.requester}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name) * dir;
      if (sortBy === 'category') return a.category.localeCompare(b.category) * dir;
      if (sortBy === 'status') return a.statusLabel.localeCompare(b.statusLabel) * dir;
      return (a.amount - b.amount) * dir;
    });
  });

  function formatAmount(item: LedgerEntry): string {
    const formatted = item.amount.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD'
    });
    return item.isGrant ? `+${formatted}` : formatted;
  }

  function clearSecondaryFilters() {
    categoryFilter = 'All';
    largeOnly = false;
    mentorOnly = false;
  }

  function resetAllFilters() {
    statusFilter = 'all';
    query = '';
    clearSecondaryFilters();
  }
</script>

<div class="space-y-3">
  <FilterBar
    options={statusOptions}
    bind:value={statusFilter}
    bind:search={query}
    searchPlaceholder="Search expenses, grants, POs…"
    showSearch
  >
    {#snippet trailing()}
      <FilterPopover
        bind:open={popoverOpen}
        activeCount={secondaryFilterCount}
        label="Filters"
        onclear={clearSecondaryFilters}
      >
        <div class="space-y-1.5">
          <p class="type-label-sm" style="color: var(--color-on-surface-variant)">Category</p>
          <div class="flex flex-wrap gap-1.5">
            {#each categories as cat (cat)}
              <button
                type="button"
                class="filter-chip"
                aria-pressed={categoryFilter === cat}
                onclick={() => {
                  categoryFilter = cat;
                }}
              >
                {cat}
              </button>
            {/each}
          </div>
        </div>

        <div class="space-y-2.5 pt-1">
          <Checkbox
            bind:checked={largeOnly}
            label="Over $500 only"
            description="Focus on major orders and season grants"
          />
          <Checkbox
            bind:checked={mentorOnly}
            label="Needs mentor sign-off"
            description="Pending items awaiting treasurer review"
          />
        </div>
      </FilterPopover>
    {/snippet}
  </FilterBar>

  <DataGrid
    {columns}
    rows={filteredRows}
    rowKey={(item) => item.id}
    gridTemplate="minmax(0, 2.2fr) minmax(0, 1.1fr) 144px 136px"
    bind:sortBy
    bind:sortDir
    bind:expandedKey
    interactive
    ariaLabel="FRC 2064 season expenses and grants"
  >
    {#snippet row(item, { expanded })}
      <div class="min-w-0">
        <p class="type-title truncate">{item.name}</p>
        <p class="type-body-sm truncate" style="color: var(--color-on-surface-variant)">
          {item.vendor} · <span class="type-mono">{item.reference}</span>
        </p>
      </div>

      <span
        class="type-body-sm hidden truncate md:block"
        style="color: var(--color-on-surface-variant)"
      >
        {item.category}
      </span>

      <div>
        <StatusText label={item.statusLabel} tone={item.statusTone} fallback={item.date} />
      </div>

      <div class="flex items-center justify-between gap-2 md:justify-end">
        <span
          class="type-title type-num"
          style={item.isGrant ? 'color: var(--color-success)' : 'color: var(--color-on-surface)'}
        >
          {formatAmount(item)}
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          class={`shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
          style="color: var(--color-on-surface-subtle)"
        />
      </div>
    {/snippet}

    {#snippet detail(item, { close })}
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <Avatar name={item.requester} size="sm" tone={item.isGrant ? 'violet' : 'primary'} />
            <div>
              <p class="type-label" style="color: var(--color-on-surface)">{item.requester}</p>
              <p class="type-body-sm type-num" style="color: var(--color-on-surface-variant)">
                {item.date} · {item.account}
              </p>
            </div>
          </div>

          <button type="button" class="btn btn-text btn-sm" onclick={close}>
            Close details
          </button>
        </div>

        <p class="type-body-sm" style="color: var(--color-on-surface-variant)">
          {item.note}
        </p>

        <div class="flex flex-wrap items-center gap-2">
          <StatusPill tone={item.statusTone} size="sm">{item.statusLabel}</StatusPill>
          <span class="type-body-sm" style="color: var(--color-on-surface-variant)">
            {item.category} · <span class="type-mono">{item.reference}</span>
          </span>
        </div>
      </div>
    {/snippet}

    {#snippet empty()}
      <EmptyState
        icon={Receipt}
        title="No matching ledger entries"
        description="Try clearing the search query or relaxing your active status and category filters."
      >
        {#snippet action()}
          <button type="button" class="btn btn-tonal btn-sm" onclick={resetAllFilters}>
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        {/snippet}
      </EmptyState>
    {/snippet}
  </DataGrid>
</div>
```

[data-grid/Example.svelte](data-grid/Example.svelte)

## Metrics, rings & sparklines

Bento KPI tiles, filled progress cards, circular ring gauges, status tiles, and proportion ribbons with Google Health load-in motion.

![Metrics, rings & sparklines](metrics/preview.gif)

```svelte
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
  } from '@frc2064/ui';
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
```

[metrics/Example.svelte](metrics/Example.svelte)

## Range meters & capsule bars

Target-zone range meters for caps/headroom and stacked pill bar charts with staggered sweep-in and goal-met badges.

![Range meters & capsule bars](range-bars/preview.gif)

```svelte
<script lang="ts">
  import {
    CapsuleBarChart,
    Card,
    MetricTile,
    RangeMeter,
    type CapsuleBarItem
  } from '@frc2064/ui';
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
```

[range-bars/Example.svelte](range-bars/Example.svelte)

## Controls & feedback

M3 Expressive switches, checkboxes, banners, avatars, copyable code blocks, wavy dividers, empty states, and FAB.

![Controls & feedback](controls-feedback/preview.png)

```svelte
<script lang="ts">
  import {
    Avatar,
    Banner,
    Card,
    Checkbox,
    CodeBlock,
    EmptyState,
    Fab,
    StatusPill,
    Switch,
    WavyDivider,
    type AvatarTone
  } from '@frc2064/ui';
  import { Inbox, Plus, Sparkles } from 'lucide-svelte';

  let allowPro = $state(true);
  let requireMentor = $state(false);
  let compactDigest = $state(true);

  let checkPerimeter = $state(true);
  let checkCanIds = $state(true);
  let checkReceipts = $state(false);

  let pauseDismissed = $state(false);
  let fabClicks = $state(0);

  const completedChecks = $derived(
    Number(checkPerimeter) + Number(checkCanIds) + Number(checkReceipts)
  );

  const avatarTones: Array<{ name: string; tone: AvatarTone; label: string }> = [
    { name: 'Sam Rivera', tone: 'neutral', label: 'Neutral' },
    { name: 'Maya Kowalski', tone: 'primary', label: 'Primary' },
    { name: 'Elena Park', tone: 'success', label: 'Success' },
    { name: 'Devon Reyes', tone: 'warning', label: 'Warning' },
    { name: 'Noah Patel', tone: 'error', label: 'Error' },
    { name: 'Priya Nair', tone: 'teal', label: 'Teal' },
    { name: 'Coach Alvarez', tone: 'violet', label: 'Violet' }
  ];

  const sampleCode = `export const banyanPolicy = {
  repo: 'FRC-2064/robot-2026',
  defaultModel: 'gemini-2.5-flash',
  escalateModel: 'gemini-2.5-pro',
  monthlyCapUsd: 10.0,
  requireMentorApproval: true
};`;
</script>

<div class="space-y-6">
  <div class="grid gap-3 md:grid-cols-2">
    <Card padding="md" class="space-y-4">
      <div class="flex items-center justify-between gap-2">
        <p class="type-title">Switches</p>
        <StatusPill tone={allowPro ? 'success' : 'neutral'} size="sm">
          {allowPro ? 'Pro enabled' : 'Flash only'}
        </StatusPill>
      </div>

      <div class="space-y-4">
        <Switch
          class="w-full"
          size="md"
          bind:checked={allowPro}
          label="Allow Gemini Pro runs"
          description="Permit students to escalate complex WPILib threads."
        />
        <Switch
          class="w-full"
          size="md"
          bind:checked={requireMentor}
          label="Require mentor PR approval"
          description="Hold merges to robot-2026 until a mentor signs off."
        />
        <Switch
          class="w-full"
          size="sm"
          bind:checked={compactDigest}
          label="Compact daily digest (sm)"
          description="Smaller switch density for compact table or drawer rows."
        />
      </div>
    </Card>

    <Card padding="md" class="flex flex-col justify-between gap-4">
      <div class="space-y-4">
        <div class="flex items-center justify-between gap-2">
          <p class="type-title">Checkboxes</p>
          <StatusPill tone={completedChecks === 3 ? 'success' : 'neutral'} size="sm" class="type-num">
            {completedChecks} of 3 complete
          </StatusPill>
        </div>

        <div class="space-y-3.5">
          <Checkbox
            bind:checked={checkPerimeter}
            label="Bumper & frame perimeter verified"
            description="Confirmed under 120 in perimeter ahead of district inspection."
          />
          <Checkbox
            bind:checked={checkCanIds}
            label="CAN bus IDs documented in README"
            description="Swerve modules 1–4 and intake TalonFX controllers mapped."
          />
          <Checkbox
            bind:checked={checkReceipts}
            label="McMaster-Carr receipts uploaded"
            description="Reconciles hardware purchases with Hack Club Bank."
          />
        </div>
      </div>
    </Card>
  </div>

  <div class="space-y-2.5">
    <Banner tone="info" title="GitHub App sync scheduled">
      Repository permissions for <code class="type-mono">FRC-2064</code> refresh automatically every
      <span class="type-num">15</span> minutes.
    </Banner>
    <Banner tone="success" title="Hack Club Bank reconciled">
      All <span class="type-num">84</span> season transactions match bank statements as of
      <span class="type-num">Nov 27</span>.
    </Banner>
    <Banner tone="warning" title="Monthly AI budget at 82%">
      Team spend is <span class="type-num">$41.10</span> of <span class="type-num">$50.00</span> with
      <span class="type-num">4</span> days left in the billing cycle.
    </Banner>

    {#if !pauseDismissed}
      <Banner
        tone="error"
        title="Emergency pause active"
        dismissible
        ondismiss={() => {
          pauseDismissed = true;
        }}
      >
        Banyan bot runs are paused by a mentor while investigating a retry loop.
        {#snippet action()}
          <button
            type="button"
            class="btn btn-surface btn-sm"
            onclick={() => {
              pauseDismissed = true;
            }}
          >
            Resume bot
          </button>
        {/snippet}
      </Banner>
    {:else}
      <div class="flex justify-end">
        <button
          type="button"
          class="btn btn-text btn-sm"
          onclick={() => {
            pauseDismissed = false;
          }}
        >
          Restore alert banner
        </button>
      </div>
    {/if}
  </div>

  <WavyDivider label="Identity, code & actions" />

  <div class="grid gap-3 md:grid-cols-12">
    <Card padding="md" class="space-y-4 md:col-span-7">
      <p class="type-title">Avatars — sizes & tones</p>

      <div class="flex flex-wrap items-center gap-4">
        <div class="flex items-center gap-2">
          <Avatar name="Maya Kowalski" size="sm" tone="primary" />
          <span class="type-label-sm" style="color: var(--color-on-surface-variant)">sm</span>
        </div>
        <div class="flex items-center gap-2">
          <Avatar name="Maya Kowalski" size="md" tone="primary" />
          <span class="type-label-sm" style="color: var(--color-on-surface-variant)">md</span>
        </div>
        <div class="flex items-center gap-2">
          <Avatar name="Maya Kowalski" size="lg" tone="primary" />
          <span class="type-label-sm" style="color: var(--color-on-surface-variant)">lg</span>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        {#each avatarTones as item (item.tone)}
          <div class="flex flex-col items-center gap-1">
            <Avatar name={item.name} tone={item.tone} />
            <span class="type-label-sm" style="color: var(--color-on-surface-subtle)">
              {item.label}
            </span>
          </div>
        {/each}
      </div>
    </Card>

    <Card padding="md" class="flex flex-col justify-between gap-4 md:col-span-5">
      <div>
        <p class="type-title">Floating action button</p>
        <p class="type-body-sm mt-0.5" style="color: var(--color-on-surface-variant)">
          M3 Expressive squircle FAB shown inline in extended and icon-only forms.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <Fab
          icon={Plus}
          label="New request"
          fixed={false}
          onclick={() => {
            fabClicks += 1;
          }}
        />
        <Fab
          icon={Sparkles}
          ariaLabel="Ask Banyan"
          fixed={false}
          onclick={() => {
            fabClicks += 1;
          }}
        />
      </div>

      <p class="type-body-sm type-num" style="color: var(--color-on-surface-subtle)">
        {fabClicks === 0 ? 'Press either FAB to preview press morph physics' : `Triggered ${fabClicks} ${fabClicks === 1 ? 'time' : 'times'}`}
      </p>
    </Card>
  </div>

  <CodeBlock label="banyan/policy.ts" copyable code={sampleCode} />

  <EmptyState
    icon={Inbox}
    title="No flagged runs this week"
    description="Every Discord coding thread stayed within student budget caps and passed automated checks."
  >
    {#snippet action()}
      <button type="button" class="btn btn-tonal">Browse all runs</button>
    {/snippet}
  </EmptyState>
</div>
```

[controls-feedback/Example.svelte](controls-feedback/Example.svelte)

## Inputs

Filled tonal M3Input, M3Select, and M3Textarea with helper and validation states.

![Inputs](inputs/preview.png)

```svelte
<script lang="ts">
  import { M3Input, M3Select, M3Textarea } from '@frc2064/ui';

  let email = $state('');
  let role = $state('student');
  let prompt = $state('Follow WPILib Command-Based patterns and avoid modifying CAN IDs without asking.');

  const invalid = $derived(email.length > 0 && !email.includes('@'));
</script>

<div class="space-y-4">
  <div class="grid gap-4 sm:grid-cols-2">
    <M3Input
      label="Email"
      type="email"
      placeholder="student@2064.team"
      bind:value={email}
      required
      helper="Filled tonal field — focus reveals a crisp primary ring."
      error={invalid ? 'That is not an email address.' : undefined}
    />

    <M3Select
      label="Role"
      bind:value={role}
      options={[
        { value: 'viewer', label: 'Viewer' },
        { value: 'student', label: 'Student' },
        { value: 'mentor', label: 'Mentor' }
      ]}
      helper="Controls write access and approval gates."
    />
  </div>

  <M3Textarea
    label="Repository system instructions"
    bind:value={prompt}
    rows={2}
    helper="Optional prompt injected for every Discord forum thread on this repo."
  />
</div>
```

[inputs/Example.svelte](inputs/Example.svelte)

## Page header

Calm sentence-case display title, stat line, and actions slot.

![Page header](page-header/preview.png)

```svelte
<script lang="ts">
  import { PageHeader } from '@frc2064/ui';
  import { Plus, RefreshCw } from 'lucide-svelte';
</script>

<PageHeader
  title="Expenses"
  stat="$12,345 across 84 requests this season"
>
  {#snippet actions()}
    <button type="button" class="btn btn-tonal">
      <RefreshCw size={16} />
      <span>Sync bank</span>
    </button>
    <button type="button" class="btn btn-filled">
      <Plus size={18} />
      <span>New expense</span>
    </button>
  {/snippet}
</PageHeader>
```

[page-header/Example.svelte](page-header/Example.svelte)

## Segmented toggle

A two-or-more-way switch with a spring-driven sliding pill.

![Segmented toggle](segmented/preview.png)

```svelte
<script lang="ts">
  import { SegmentedToggle, type SegmentedOption } from '@frc2064/ui';

  let view = $state('open');

  const options: SegmentedOption[] = [
    { value: 'open', label: 'Open', badge: 3 },
    { value: 'closed', label: 'Closed' },
    { value: 'all', label: 'All of them' }
  ];
</script>

<SegmentedToggle {options} bind:value={view} ariaLabel="Expense view" />

<p class="type-body-sm mt-2">Showing: {view}</p>

<!--
  Options also take an `icon` (any lucide component). Pass
  class="segmented-full" to stretch the strip to its container, and use
  `onchange` instead of bind: when the value lives behind a setter.
-->
```

[segmented/Example.svelte](segmented/Example.svelte)

## Modal and drawer

Borderless 28px overlays with built-in focus trapping, Escape dismissal, and asymmetric M3E motion.

![Modal and drawer](modal-drawer/preview.gif)

```svelte
<script lang="ts">
  import { M3Modal, M3Drawer } from '@frc2064/ui';

  let modalOpen = $state(false);
  let drawerOpen = $state(false);
  let sheetOpen = $state(false);
</script>

<div class="flex flex-wrap gap-2">
  <button class="btn btn-filled" onclick={() => (modalOpen = true)}>Modal</button>
  <button class="btn btn-tonal" onclick={() => (drawerOpen = true)}>Drawer</button>
  <button class="btn btn-secondary" onclick={() => (sheetOpen = true)}>Bottom sheet</button>
</div>

<M3Modal
  bind:open={modalOpen}
  title="Edit expense"
  description="Changes are logged to the audit trail."
  hideDescriptionOnMobile
  maxWidth="lg"
  onclose={() => (modalOpen = false)}
>
  <p class="type-body">Body.</p>
  {#snippet footer()}
    <div class="form-actions w-full">
      <button type="button" class="btn btn-text" style="color: var(--color-error)" onclick={() => (modalOpen = false)}>
        Delete
      </button>
      <div class="form-actions-end">
        <button type="button" class="btn btn-text form-actions-cancel" onclick={() => (modalOpen = false)}>
          Cancel
        </button>
        <button type="button" class="btn btn-filled" onclick={() => (modalOpen = false)}>Save</button>
      </div>
    </div>
  {/snippet}
</M3Modal>

<M3Drawer bind:open={drawerOpen} title="Filters" mobileBottom onclose={() => (drawerOpen = false)}>
  <p class="type-body">Slides from the right on desktop and rises as a bottom sheet on phones.</p>
  {#snippet footer()}
    <button class="btn btn-text" onclick={() => (drawerOpen = false)}>Close</button>
  {/snippet}
</M3Drawer>

<M3Drawer bind:open={sheetOpen} title="Quick actions" side="bottom" onclose={() => (sheetOpen = false)}>
  <p class="type-body">Explicit bottom sheet with safe-area padding and contained scrolling.</p>
  {#snippet footer()}
    <button class="btn btn-filled" onclick={() => (sheetOpen = false)}>Done</button>
  {/snippet}
</M3Drawer>

<!--
  maxWidth is sm | md | lg | xl | 2xl and defaults to lg. Both take `onclose`
  because they also close on Escape and on a backdrop click, and the parent
  has to hear about it. Pass `mobileBottom` on M3Drawer to keep a right drawer
  on desktop while sliding up from the bottom on phones.
-->
```

[modal-drawer/Example.svelte](modal-drawer/Example.svelte)

## Toasts

A queue, not a stack: one snackbar at a time.

![Toasts](toasts/preview.png)

```svelte
<script lang="ts">
  import { Toast, toasts } from '@frc2064/ui';
</script>

<!-- Mount <Toast /> once near the app root, not per call site. -->
<Toast />

<div class="flex flex-wrap gap-2">
  <button class="btn btn-filled" onclick={() => toasts.show('Saved')}>Success</button>
  <button class="btn btn-tonal" onclick={() => toasts.show('Heads up', 'info')}>Info</button>
  <button class="btn btn-danger" onclick={() => toasts.show('That failed', 'error')}>Error</button>
</div>

<!--
  show(text, type) takes 'success' (the default), 'info' or 'error', and
  clears itself after four seconds; toasts.dismiss() clears it early. One is
  visible at a time -- a second show() replaces the first rather than
  stacking, so a retry does not pile up.
-->
```

[toasts/Example.svelte](toasts/Example.svelte)

## Theme controls

ThemeToggle and ThemePicker, both driven by your own per-app store.

![Theme controls](theme/preview.png)

```svelte
<script lang="ts">
  import { ThemePicker, ThemeToggle, createTheme } from '@frc2064/ui';

  // Both controls take the store as a prop rather than importing a singleton:
  // the localStorage key belongs to the app, not to the library.
  let { theme = createTheme({ key: 'ui_demo_theme' }) } = $props();
</script>

<div class="flex items-center gap-4">
  <ThemeToggle {theme} />
  <span class="type-body-sm">preference: {theme.preference} → resolved: {theme.resolved}</span>
</div>

<div class="mt-3">
  <ThemePicker {theme} />
</div>
```

[theme/Example.svelte](theme/Example.svelte)

## Motion

Shared M3 Expressive spatial and effects easings on a reordering segmented list.

![Motion](motion/preview.gif)

```svelte
<script lang="ts">
  import { flip } from 'svelte/animate';
  import { fly, scale } from 'svelte/transition';
  import { SegmentedList, SegmentedRow, StatusPill } from '@frc2064/ui';
  import { listItem } from '@frc2064/ui/motion';

  let rows = $state([
    { id: 1, name: 'Drivetrain gearbox', vendor: 'WCP', cost: '$412.00', status: 'Cleared', tone: 'success' as const },
    { id: 2, name: 'Polycarbonate sheet', vendor: 'McMaster-Carr', cost: '$88.50', status: 'Pending', tone: 'warning' as const },
    { id: 3, name: 'Limelight 3G mount', vendor: 'REV Robotics', cost: '$34.20', status: 'Approved', tone: 'primary' as const },
    { id: 4, name: 'Battery charger bank', vendor: 'AndyMark', cost: '$219.99', status: 'Cleared', tone: 'success' as const }
  ]);

  const shuffle = () => (rows = [...rows].sort(() => Math.random() - 0.5));
  const drop = () => (rows = rows.slice(0, -1));
</script>

<div class="mb-3 flex gap-2">
  <button type="button" class="btn btn-tonal btn-sm" onclick={shuffle}>Shuffle</button>
  <button type="button" class="btn btn-text btn-sm" onclick={drop} disabled={rows.length === 0}>Remove</button>
</div>

<SegmentedList ariaLabel="Animated expense rows">
  {#each rows as row (row.id)}
    <div animate:flip={listItem.flip} in:fly={listItem.in} out:scale={listItem.out}>
      <SegmentedRow title={row.name} subtitle={row.vendor}>
        {#snippet trailing()}
          <div class="flex items-center gap-2.5">
            <StatusPill tone={row.tone} size="sm">{row.status}</StatusPill>
            <span class="type-title type-num">{row.cost}</span>
          </div>
        {/snippet}
      </SegmentedRow>
    </div>
  {/each}
</SegmentedList>
```

[motion/Example.svelte](motion/Example.svelte)

## App shell

Borderless SiteHeader on desktop, BottomNav on phones.

![App shell](shell/preview.png)

```svelte
<script lang="ts">
  import { BottomNav, LandscapeMark, SiteHeader, StatusPill, TeamWordmark, ThemeToggle, createTheme, type NavItem } from '@frc2064/ui';
  import { LayoutDashboard, Users, Wallet, GitBranch } from 'lucide-svelte';

  let { theme = createTheme({ key: 'ui_demo_theme' }) } = $props();

  const pathname = '/money';

  const items: NavItem[] = [
    { href: '/dashboard', label: 'Dashboard', mobileLabel: 'Home', icon: LayoutDashboard },
    { href: '/money', label: 'Expenses', icon: Wallet, badge: 3 },
    { href: '/repos', label: 'Repos', icon: GitBranch },
    { href: '/team', label: 'Team', icon: Users }
  ];
</script>

<SiteHeader {items} {pathname}>
  {#snippet brand()}
    <a href="/" class="flex items-center gap-2.5 no-underline" style="color: var(--color-on-surface)">
      <LandscapeMark variant="heliconia" />
      <TeamWordmark />
      <span class="type-title">Heliconia</span>
    </a>
  {/snippet}
  {#snippet actions()}
    <StatusPill tone="success" size="sm"><span class="type-num">v1.4</span></StatusPill>
    <ThemeToggle {theme} />
  {/snippet}
</SiteHeader>

<BottomNav {items} {pathname} />
```

[shell/Example.svelte](shell/Example.svelte)

## Scroll to top

Back-to-top FAB for long list views.

```svelte
<script lang="ts">
  import { ScrollToTop } from '@frc2064/ui';
</script>

<!--
  Drop it once at the bottom of a long page. It fades in after 400px of
  scroll, sits above the bottom nav, and takes no props.
-->
<ScrollToTop />
```

[scroll-to-top/Example.svelte](scroll-to-top/Example.svelte)
