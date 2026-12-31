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
  } from '$lib/index';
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
