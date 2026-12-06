<script lang="ts">
  import {
    Avatar,
    Checkbox,
    DataGrid,
    EmptyState,
    FilterBar,
    FilterPopover,
    StatusPill,
    type DataGridColumn,
    type FilterOption,
    type StatusTone
  } from '$lib/index';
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
        <StatusPill tone={item.statusTone} size="sm">{item.statusLabel}</StatusPill>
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
          <StatusPill tone="neutral" size="sm">{item.category}</StatusPill>
          <StatusPill tone="neutral" size="sm">
            <span class="type-mono">{item.reference}</span>
          </StatusPill>
          {#if item.needsMentor}
            <StatusPill tone="warning" size="sm">Awaiting treasurer approval</StatusPill>
          {/if}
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
