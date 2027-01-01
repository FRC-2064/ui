<script lang="ts" module>
  export interface DataGridColumn {
    key: string;
    label: string;
    align?: 'left' | 'center' | 'right';
    sortable?: boolean;
    hideBelowMd?: boolean;
  }
</script>

<script lang="ts" generics="T">
  import type { Snippet } from 'svelte';
  import { flip } from 'svelte/animate';
  import { ChevronDown, ChevronUp } from 'lucide-svelte';
  import { listRow } from '../motion';
  import SegmentedList from './SegmentedList.svelte';
  import SegmentedRow from './SegmentedRow.svelte';

  interface Props {
    columns: DataGridColumn[];
    rows: T[];
    rowKey: (row: T) => string;
    gridTemplate?: string;
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
    onsort?: (key: string, dir: 'asc' | 'desc') => void;
    /**
     * Hide the built-in mobile sort dropdown above the list (for example when
     * `FilterDrawer` already exposes sorting alongside filters on phones).
     */
    hideMobileSort?: boolean;
    expandedKey?: string | null;
    interactive?: boolean | ((row: T) => boolean);
    onrowclick?: (row: T) => void;
    row: Snippet<[T, { expanded: boolean; toggle: () => void }]>;
    detail?: Snippet<[T, { close: () => void }]>;
    empty?: Snippet;
    footerAction?: Snippet;
    ariaLabel?: string;
    class?: string;
  }

  let {
    columns,
    rows,
    rowKey,
    gridTemplate,
    sortBy = $bindable<string | undefined>(undefined),
    sortDir = $bindable<'asc' | 'desc'>('desc'),
    onsort,
    hideMobileSort = false,
    expandedKey = $bindable<string | null>(null),
    interactive = false,
    onrowclick,
    row,
    detail,
    empty,
    footerAction,
    ariaLabel,
    class: className = ''
  }: Props = $props();

  const sortableColumns = $derived(columns.filter((col) => col.sortable));
  const resolvedCols = $derived(
    gridTemplate ?? `repeat(${Math.max(columns.length, 1)}, minmax(0, 1fr))`
  );

  function alignClass(align?: 'left' | 'center' | 'right'): string {
    if (align === 'right') return 'justify-end text-right';
    if (align === 'center') return 'justify-center text-center';
    return 'justify-start text-left';
  }

  function handleSort(key: string) {
    const nextDir: 'asc' | 'desc' = sortBy === key ? (sortDir === 'asc' ? 'desc' : 'asc') : 'desc';
    sortBy = key;
    sortDir = nextDir;
    onsort?.(key, nextDir);
  }

  function handleMobileSortSelect(e: Event & { currentTarget: HTMLSelectElement }) {
    const key = e.currentTarget.value;
    if (!key) return;
    sortBy = key;
    onsort?.(key, sortDir);
  }

  function toggleMobileSortDir() {
    const key = sortBy ?? sortableColumns[0]?.key;
    if (!key) return;
    const nextDir: 'asc' | 'desc' = sortDir === 'asc' ? 'desc' : 'asc';
    sortBy = key;
    sortDir = nextDir;
    onsort?.(key, nextDir);
  }

  function isRowInteractive(item: T): boolean {
    return typeof interactive === 'function' ? interactive(item) : Boolean(interactive);
  }

  function toggleRow(key: string) {
    expandedKey = expandedKey === key ? null : key;
  }

  function closeRow(key: string) {
    if (expandedKey === key) expandedKey = null;
  }
</script>

<div class={`dg-root ${className}`.trim()} style={`--dg-cols: ${resolvedCols}`}>
  {#if sortableColumns.length > 0 && !hideMobileSort}
    <div class="mb-2.5 flex items-center justify-end gap-2 md:hidden">
      <select
        class="select-input select-inline type-label"
        aria-label="Sort by"
        value={sortBy ?? ''}
        onchange={handleMobileSortSelect}
      >
        {#if !sortBy}
          <option value="" disabled>Sort by…</option>
        {/if}
        {#each sortableColumns as col (col.key)}
          <option value={col.key}>Sort: {col.label}</option>
        {/each}
      </select>
      <button
        type="button"
        class="icon-btn icon-btn-sm"
        style="background: var(--color-surface-container); color: var(--color-on-surface);"
        aria-label={sortDir === 'asc' ? 'Sort descending' : 'Sort ascending'}
        title={sortDir === 'asc' ? 'Ascending' : 'Descending'}
        onclick={toggleMobileSortDir}
      >
        {#if sortDir === 'asc'}
          <ChevronUp size={16} aria-hidden="true" />
        {:else}
          <ChevronDown size={16} aria-hidden="true" />
        {/if}
      </button>
    </div>
  {/if}

  {#if columns.length > 0}
    <div class="dg-header px-4 pb-2 sm:px-5" role="row">
      {#each columns as col (col.key)}
        {@const active = sortBy === col.key}
        <div
          role="columnheader"
          aria-sort={col.sortable
            ? active
              ? sortDir === 'asc'
                ? 'ascending'
                : 'descending'
              : 'none'
            : undefined}
          class={`flex min-w-0 items-center ${alignClass(col.align)}`}
        >
          {#if col.sortable}
            <button
              type="button"
              class="dg-sort-btn type-label-sm group inline-flex items-center gap-1"
              class:is-active={active}
              onclick={() => handleSort(col.key)}
            >
              <span class="truncate">{col.label}</span>
              {#if active && sortDir === 'asc'}
                <ChevronUp size={14} class="shrink-0" aria-hidden="true" />
              {:else if active}
                <ChevronDown size={14} class="shrink-0" aria-hidden="true" />
              {:else}
                <ChevronDown
                  size={14}
                  class="shrink-0 opacity-30 transition-opacity group-hover:opacity-75"
                  aria-hidden="true"
                />
              {/if}
            </button>
          {:else}
            <span class="type-label-sm truncate" style="color: var(--color-on-surface-subtle)">
              {col.label}
            </span>
          {/if}
        </div>
      {/each}
    </div>
  {/if}

  {#if rows.length === 0 && empty}
    <div>
      {@render empty()}
    </div>
    {#if footerAction}
      <div class="mt-2.5">
        {@render footerAction()}
      </div>
    {/if}
  {:else}
    <SegmentedList {ariaLabel} {footerAction}>
      {#each rows as item (rowKey(item))}
        <div animate:flip={listRow.flip} role="listitem">
          {#snippet rowDetail()}
            {@render detail?.(item, { close: () => closeRow(rowKey(item)) })}
          {/snippet}
          <SegmentedRow
            interactive={isRowInteractive(item)}
            expandable={Boolean(detail)}
            showChevron={false}
            listItem={false}
            bind:expanded={
              () => expandedKey === rowKey(item),
              (next) => {
                const k = rowKey(item);
                expandedKey = next ? k : expandedKey === k ? null : expandedKey;
              }
            }
            onclick={onrowclick ? () => onrowclick(item) : undefined}
            detail={detail ? rowDetail : undefined}
          >
            {#if gridTemplate}
              <div class="dg-row-grid">
                {@render row(item, {
                  expanded: expandedKey === rowKey(item),
                  toggle: () => toggleRow(rowKey(item))
                })}
              </div>
            {:else}
              {@render row(item, {
                expanded: expandedKey === rowKey(item),
                toggle: () => toggleRow(rowKey(item))
              })}
            {/if}
          </SegmentedRow>
        </div>
      {/each}
    </SegmentedList>
  {/if}
</div>

<style>
  .dg-header {
    display: none;
  }

  .dg-row-grid {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .dg-sort-btn {
    border: 0;
    padding: 2px 4px;
    margin: -2px -4px;
    border-radius: var(--shape-s);
    background: transparent;
    color: var(--color-on-surface-subtle);
    font-family: inherit;
    cursor: pointer;
    transition: color var(--dur-fast-effects) var(--ease-fast-effects);
  }

  .dg-sort-btn:hover,
  .dg-sort-btn.is-active {
    color: var(--color-on-surface);
  }

  .dg-sort-btn:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  @media (min-width: 768px) {
    .dg-header,
    .dg-row-grid {
      display: grid;
      grid-template-columns: var(--dg-cols);
      align-items: center;
      column-gap: 1rem;
    }
  }
</style>
