<script lang="ts">
  import type { Snippet } from 'svelte';
  import { ArrowDown, ArrowUp, SlidersHorizontal } from 'lucide-svelte';
  import M3Drawer, { type DrawerSide } from './M3Drawer.svelte';
  import M3Select, { type SelectOption } from './M3Select.svelte';
  import type { DataGridColumn } from './DataGrid.svelte';

  /**
   * Phone-friendly filter (and optional sort) drawer.
   *
   * Renders a tonal `.filter-chip` trigger with an active change counter that
   * opens an `M3Drawer` (bottom sheet on phones by default). Pair with
   * `FilterPopover` on desktop or use across all breakpoints when a view has
   * multiple filter groups plus sorting.
   */
  interface Props {
    columns?: DataGridColumn[];
    sortOptions?: SelectOption[];
    defaultSort?: string;
    defaultSortDir?: 'asc' | 'desc';
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
    onsort?: (key: string, dir: 'asc' | 'desc') => void;
    activeCount?: number;
    count?: number;
    resultLabel?: string;
    resultLabelPlural?: string;
    confirmLabel?: string;
    label?: string;
    title?: string;
    side?: DrawerSide;
    mobileBottom?: boolean;
    open?: boolean;
    onclear?: () => void;
    children?: Snippet;
    class?: string;
  }

  let {
    columns = [],
    sortOptions,
    defaultSort,
    defaultSortDir = 'desc',
    sortBy = $bindable<string | undefined>(undefined),
    sortDir = $bindable<'asc' | 'desc'>('desc'),
    onsort,
    activeCount = 0,
    count,
    resultLabel = 'result',
    resultLabelPlural = 'results',
    confirmLabel,
    label = 'Filters',
    title,
    side = 'right',
    mobileBottom = true,
    open = $bindable(false),
    onclear,
    children,
    class: className = ''
  }: Props = $props();

  const resolvedSortOptions = $derived<SelectOption[]>(
    sortOptions ?? columns.filter((c) => c.sortable).map((c) => ({ value: c.key, label: c.label }))
  );

  const hasSort = $derived(resolvedSortOptions.length > 0 && (defaultSort !== undefined || sortBy !== undefined));
  const drawerTitle = $derived(title ?? (hasSort ? 'Sort and filter' : label));

  const sortChanged = $derived(
    hasSort &&
      defaultSort !== undefined &&
      (sortBy !== defaultSort || sortDir !== defaultSortDir)
  );

  const changes = $derived(Math.max(0, activeCount) + Number(sortChanged));

  const resolvedConfirmLabel = $derived(
    confirmLabel ??
      (count !== undefined
        ? `Show ${count} ${count === 1 ? resultLabel : resultLabelPlural}`
        : 'Done')
  );

  function handleSortChange() {
    if (sortBy) {
      onsort?.(sortBy, sortDir);
    }
  }

  function toggleSortDir() {
    const key = sortBy ?? resolvedSortOptions[0]?.value;
    if (!key) return;
    sortBy = key;
    sortDir = sortDir === 'asc' ? 'desc' : 'asc';
    onsort?.(key, sortDir);
  }

  function reset() {
    if (hasSort && defaultSort !== undefined) {
      sortBy = defaultSort;
      sortDir = defaultSortDir;
      onsort?.(defaultSort, defaultSortDir);
    }
    onclear?.();
  }
</script>

<button
  type="button"
  class={`filter-chip ${className}`.trim()}
  aria-haspopup="dialog"
  aria-expanded={open}
  title={drawerTitle}
  style:background={changes > 0 ? 'var(--color-primary-container)' : undefined}
  style:color={changes > 0 ? 'var(--color-on-primary-container)' : undefined}
  onclick={() => {
    open = true;
  }}
>
  <SlidersHorizontal size={16} aria-hidden="true" />
  <span>{label}</span>
  {#if changes > 0}
    <span
      class="type-num inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 text-[11px] leading-[18px] font-semibold"
      style="background: var(--color-primary); color: var(--color-on-primary);"
    >
      {changes}
    </span>
  {/if}
</button>

<M3Drawer
  bind:open
  title={drawerTitle}
  {side}
  {mobileBottom}
  onclose={() => {
    open = false;
  }}
>
  {#if hasSort}
    <div class="flex items-end gap-2 max-[390px]:flex-col max-[390px]:items-stretch">
      <M3Select
        label="Sort by"
        class="min-w-0 flex-1"
        options={resolvedSortOptions}
        bind:value={sortBy}
        onchange={handleSortChange}
      />
      <button
        type="button"
        class="btn btn-secondary shrink-0"
        aria-label={sortDir === 'asc' ? 'Sort descending' : 'Sort ascending'}
        onclick={toggleSortDir}
      >
        {#if sortDir === 'asc'}
          <ArrowUp size={16} aria-hidden="true" />
        {:else}
          <ArrowDown size={16} aria-hidden="true" />
        {/if}
        <span>{sortDir === 'asc' ? 'Ascending' : 'Descending'}</span>
      </button>
    </div>
  {/if}

  {@render children?.()}

  {#snippet footer()}
    {#if onclear || (hasSort && defaultSort !== undefined)}
      <button type="button" class="btn btn-text" onclick={reset}>Reset</button>
    {/if}
    <button
      type="button"
      class="btn btn-filled type-num"
      onclick={() => {
        open = false;
      }}
    >
      {resolvedConfirmLabel}
    </button>
  {/snippet}
</M3Drawer>
