<script lang="ts" generics="T">
  import type { Snippet } from 'svelte';
  import { flip } from 'svelte/animate';
  import { fly, scale } from 'svelte/transition';
  import { listItem } from '../motion';
  import { phone } from '../viewport';
  import Card from './Card.svelte';
  import SegmentedList from './SegmentedList.svelte';
  import SegmentedRow from './SegmentedRow.svelte';

  /**
   * Adaptive card-grid / phone-list directory.
   *
   * Renders a multi-column borderless `Card` grid on desktop (`>= 768px`) where
   * both `summary` and `details` are visible, and automatically collapses into
   * a `SegmentedList` of expandable `SegmentedRow`s on phone viewports so long
   * directories stay scannable without duplicated markup.
   */
  interface Props {
    items: T[];
    itemKey: (item: T) => string;
    ariaLabel?: string;
    columns?: 2 | 3 | 4;
    mode?: 'auto' | 'list' | 'grid';
    animate?: boolean;
    summary: Snippet<[T, { expanded: boolean; isPhone: boolean }]>;
    details?: Snippet<[T]>;
    empty?: Snippet;
    footerAction?: Snippet;
    class?: string;
  }

  let {
    items,
    itemKey,
    ariaLabel,
    columns = 3,
    mode = 'auto',
    animate = true,
    summary,
    details,
    empty,
    footerAction,
    class: className = ''
  }: Props = $props();

  let expandedByKey = $state<Record<string, boolean>>({});

  const isList = $derived(mode === 'list' || (mode === 'auto' && phone.current));

  const gridColumnClass: Record<2 | 3 | 4, string> = {
    2: 'grid gap-3 md:grid-cols-2',
    3: 'grid gap-3 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid gap-3 md:grid-cols-2 lg:grid-cols-4'
  };
</script>

{#snippet recordBody(item: T, key: string)}
  {#if isList}
    <SegmentedRow
      expandable={Boolean(details)}
      showChevron={Boolean(details)}
      bind:expanded={
        () => Boolean(expandedByKey[key]),
        (next) => {
          expandedByKey[key] = next;
        }
      }
    >
      {@render summary(item, { expanded: Boolean(expandedByKey[key]), isPhone: true })}
      {#snippet detail()}
        {#if details}
          <div class="space-y-3">{@render details(item)}</div>
        {/if}
      {/snippet}
    </SegmentedRow>
  {:else}
    <Card tag="article" padding="md" class="flex h-full flex-col gap-3">
      {@render summary(item, { expanded: true, isPhone: false })}
      {#if details}
        {@render details(item)}
      {/if}
    </Card>
  {/if}
{/snippet}

{#snippet records()}
  {#if animate}
    {#each items as item (itemKey(item))}
      <div
        animate:flip={listItem.flip}
        in:fly={listItem.in}
        out:scale={listItem.out}
        role="listitem"
        class="min-w-0 [overflow-wrap:anywhere]"
      >
        {@render recordBody(item, itemKey(item))}
      </div>
    {/each}
  {:else}
    {#each items as item (itemKey(item))}
      <div role="listitem" class="min-w-0 [overflow-wrap:anywhere]">
        {@render recordBody(item, itemKey(item))}
      </div>
    {/each}
  {/if}
{/snippet}

{#if items.length === 0 && empty}
  <div class={className}>
    {@render empty()}
    {#if footerAction}
      <div class="mt-2.5">
        {@render footerAction()}
      </div>
    {/if}
  </div>
{:else if isList}
  <SegmentedList {ariaLabel} {footerAction} class={className}>
    {@render records()}
  </SegmentedList>
{:else}
  <div class={className}>
    <div role="list" aria-label={ariaLabel} class={gridColumnClass[columns]}>
      {@render records()}
    </div>
    {#if footerAction}
      <div class="mt-3">
        {@render footerAction()}
      </div>
    {/if}
  </div>
{/if}
