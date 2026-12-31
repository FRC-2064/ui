<script lang="ts" module>
  import type { ComponentType } from 'svelte';

  export interface FilterOption {
    value: string;
    label: string;
    count?: number;
    icon?: ComponentType;
    tone?: 'default' | 'warning';
  }

  export type FilterMobileOptionsMode = 'wrap' | 'scroll' | 'select';
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Search, X } from 'lucide-svelte';

  interface Props {
    options?: FilterOption[];
    value?: string;
    onchange?: (value: string) => void;
    /** Accessible label for the filter option group or mobile select. */
    optionsLabel?: string;
    /**
     * How `options` adapt on phone screens (`< 768px`):
     * - `'wrap'` (default): wrapping chip rows
     * - `'scroll'`: single horizontal scrollable chip strip
     * - `'select'`: compact native pill `<select>` with counts
     */
    mobileOptions?: FilterMobileOptionsMode;
    search?: string;
    searchPlaceholder?: string;
    showSearch?: boolean;
    trailing?: Snippet;
    class?: string;
  }

  let {
    options = [],
    value = $bindable<string>('all'),
    onchange,
    optionsLabel = 'Filter options',
    mobileOptions = 'wrap',
    search = $bindable<string | undefined>(undefined),
    searchPlaceholder = 'Search…',
    showSearch,
    trailing,
    class: className = ''
  }: Props = $props();

  const hasSearch = $derived(showSearch ?? search !== undefined);

  function selectOption(nextValue: string) {
    value = nextValue;
    onchange?.(nextValue);
  }

  function chipStyle(active: boolean, tone?: 'default' | 'warning'): string | undefined {
    if (tone === 'warning' && active) {
      return 'background: var(--color-warning-container); color: var(--color-on-warning-container);';
    }
    return undefined;
  }

  function countStyle(active: boolean, tone?: 'default' | 'warning'): string {
    if (tone === 'warning') {
      if (active) {
        return 'background: color-mix(in srgb, var(--color-on-warning-container) 14%, transparent); color: inherit;';
      }
      return 'background: var(--color-warning-container); color: var(--color-on-warning-container);';
    }
    if (active) {
      return 'background: color-mix(in srgb, var(--color-on-primary-container) 14%, transparent); color: inherit;';
    }
    return 'background: var(--color-surface-container-high); color: var(--color-on-surface-variant);';
  }
</script>

<div class={`flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 ${className}`.trim()}>
  {#if options.length > 0}
    {#if mobileOptions === 'select'}
      <select
        class="select-input select-inline type-num max-w-full min-w-0 flex-1 md:hidden"
        aria-label={optionsLabel}
        {value}
        onchange={(e) => selectOption(e.currentTarget.value)}
      >
        {#each options as option (option.value)}
          <option value={option.value}>
            {option.count !== undefined ? `${option.label} (${option.count})` : option.label}
          </option>
        {/each}
      </select>
    {/if}

    <div
      class={mobileOptions === 'select'
        ? 'hidden flex-wrap items-center gap-1.5 md:flex'
        : mobileOptions === 'scroll'
          ? 'filter-chips-scroll flex items-center gap-1.5 md:flex-wrap'
          : 'flex flex-wrap items-center gap-1.5'}
      role="group"
      aria-label={optionsLabel}
    >
      {#each options as option (option.value)}
        {@const active = option.value === value}
        <button
          type="button"
          class="filter-chip"
          aria-pressed={active}
          style={chipStyle(active, option.tone)}
          onclick={() => selectOption(option.value)}
        >
          {#if option.icon}
            <option.icon size={15} aria-hidden="true" />
          {/if}
          <span>{option.label}</span>
          {#if option.count !== undefined}
            <span
              class="type-num inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 text-[11px] leading-[18px] font-semibold"
              style={countStyle(active, option.tone)}
            >
              {option.count}
            </span>
          {/if}
        </button>
      {/each}
    </div>
  {/if}

  {#if hasSearch || trailing}
    <div class="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2 sm:flex-initial">
      {#if hasSearch}
        <div class="relative min-w-[min(140px,100%)] flex-1 sm:min-w-[200px] sm:max-w-xs">
          <Search
            size={16}
            aria-hidden="true"
            class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
            style="color: var(--color-on-surface-subtle)"
          />
          <input
            type="search"
            class="text-input search-pill filter-search-input"
            class:has-clear={Boolean(search)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            value={search ?? ''}
            oninput={(e) => {
              search = e.currentTarget.value;
            }}
          />
          {#if search}
            <button
              type="button"
              class="icon-btn icon-btn-sm absolute top-1/2 right-1 -translate-y-1/2"
              aria-label="Clear search"
              onclick={() => {
                search = '';
              }}
            >
              <X size={15} aria-hidden="true" />
            </button>
          {/if}
        </div>
      {/if}

      {#if trailing}
        {@render trailing()}
      {/if}
    </div>
  {/if}
</div>

<style>
  .filter-search-input {
    padding-left: 2.5rem;
    padding-right: 1rem;
  }

  .filter-search-input.has-clear {
    padding-right: 2.5rem;
  }

  .filter-search-input::-webkit-search-cancel-button {
    -webkit-appearance: none;
    appearance: none;
  }
</style>
