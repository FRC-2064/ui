import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import SegmentedList from './SegmentedList.svelte';
import SegmentedRow from './SegmentedRow.svelte';
import FilterBar, { type FilterOption } from './FilterBar.svelte';
import FilterPopover from './FilterPopover.svelte';
import DataGrid, { type DataGridColumn } from './DataGrid.svelte';

// jsdom does not implement Web Animations API, which Svelte 5 transitions
// (`slide`, `scale`) and `animate:flip` call directly.
if (typeof Element !== 'undefined' && typeof Element.prototype.animate !== 'function') {
  Element.prototype.animate = function () {
    let cancelled = false;
    const anim = {
      currentTime: 0,
      playState: 'running' as AnimationPlayState,
      onfinish: null as ((ev: AnimationPlaybackEvent) => void) | null,
      oncancel: null as ((ev: AnimationPlaybackEvent) => void) | null,
      finished: Promise.resolve(undefined as unknown as Animation),
      cancel() {
        cancelled = true;
        anim.playState = 'idle';
        anim.oncancel?.(new Event('cancel') as AnimationPlaybackEvent);
      },
      finish() {
        if (cancelled) return;
        anim.playState = 'finished';
        anim.onfinish?.(new Event('finish') as AnimationPlaybackEvent);
      },
      play() {},
      pause() {}
    };
    queueMicrotask(() => {
      anim.finish();
    });
    return anim as unknown as Animation;
  };
}

const flushTransitions = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

const mounted: Array<{ instance: Record<string, unknown>; target: HTMLElement }> = [];

function render<Props extends Record<string, unknown>>(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Component: any,
  props: Props
) {
  const target = document.createElement('div');
  document.body.append(target);
  const instance = mount(Component, { target, props });
  flushSync();
  mounted.push({ instance, target });
  return { target, instance };
}

afterEach(() => {
  while (mounted.length > 0) {
    const entry = mounted.pop()!;
    unmount(entry.instance);
    entry.target.remove();
  }
});

describe('SegmentedList', () => {
  it('renders .seg-list with aria-label and optional footerAction outside the list', () => {
    const children = createRawSnippet(() => ({
      render: () => `<div class="seg-row">Row A</div>`
    }));
    const footerAction = createRawSnippet(() => ({
      render: () => `<button type="button" class="btn btn-surface w-full">+ Log activity</button>`
    }));

    const { target } = render(SegmentedList, {
      ariaLabel: 'Recent activity',
      children,
      footerAction
    });

    const list = target.querySelector<HTMLElement>('.seg-list')!;
    expect(list).not.toBeNull();
    expect(list.getAttribute('aria-label')).toBe('Recent activity');
    const footerBtn = target.querySelector<HTMLButtonElement>('button.btn-surface')!;
    expect(footerBtn).not.toBeNull();
    // Footer action sits outside .seg-list so :last-child corners stay on the last row.
    expect(list.contains(footerBtn)).toBe(false);
  });
});

describe('SegmentedRow', () => {
  it('toggles expanded on click and renders the detail snippet', async () => {
    const detail = createRawSnippet(() => ({
      render: () => `<div data-testid="detail-body">Receipt #2064</div>`
    }));

    const { target } = render(SegmentedRow, {
      title: 'McMaster-Carr',
      meta: 'Mar 12',
      subtitle: 'Hardware',
      expandable: true,
      detail
    });

    const row = target.querySelector<HTMLElement>('.seg-row')!;
    expect(row).not.toBeNull();
    expect(row.classList.contains('is-interactive')).toBe(true);
    expect(row.classList.contains('is-expanded')).toBe(false);
    expect(row.getAttribute('aria-expanded')).toBe('false');
    expect(target.querySelector('[data-testid="detail-body"]')).toBeNull();

    row.click();
    flushSync();

    expect(row.classList.contains('is-expanded')).toBe(true);
    expect(row.getAttribute('aria-expanded')).toBe('true');
    const detailEl = target.querySelector('[data-testid="detail-body"]');
    expect(detailEl).not.toBeNull();
    expect(detailEl?.textContent).toBe('Receipt #2064');
    expect(detailEl?.closest('.card-recessed')).not.toBeNull();

    row.click();
    flushSync();
    await flushTransitions();

    expect(row.classList.contains('is-expanded')).toBe(false);
    expect(row.getAttribute('aria-expanded')).toBe('false');
    expect(target.querySelector('[data-testid="detail-body"]')).toBeNull();
  });

  it('toggles expanded on Enter and Space keys when expandable', async () => {
    const detail = createRawSnippet(() => ({
      render: () => `<p data-testid="kb-detail">Keyboard details</p>`
    }));

    const { target } = render(SegmentedRow, {
      title: 'REV Robotics',
      expandable: true,
      detail
    });

    const row = target.querySelector<HTMLElement>('.seg-row')!;
    expect(row.getAttribute('tabindex')).toBe('0');

    row.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    );
    flushSync();
    expect(row.getAttribute('aria-expanded')).toBe('true');
    expect(target.querySelector('[data-testid="kb-detail"]')).not.toBeNull();

    row.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
    flushSync();
    await flushTransitions();
    expect(row.getAttribute('aria-expanded')).toBe('false');
    expect(target.querySelector('[data-testid="kb-detail"]')).toBeNull();
  });

  it('ignores clicks on interactive trailing elements and inside detail', () => {
    const trailingClick = vi.fn();
    const rowClick = vi.fn();

    const trailing = createRawSnippet(() => ({
      render: () => `<button type="button" data-testid="edit-btn">Edit</button>`,
      setup: (node) => {
        node.addEventListener('click', trailingClick);
        return () => node.removeEventListener('click', trailingClick);
      }
    }));

    const detail = createRawSnippet(() => ({
      render: () => `<div data-testid="detail-inner">Inner text</div>`
    }));

    const { target } = render(SegmentedRow, {
      title: 'AndyMark',
      expandable: true,
      onclick: rowClick,
      trailing,
      detail
    });

    const row = target.querySelector<HTMLElement>('.seg-row')!;
    const editBtn = target.querySelector<HTMLButtonElement>('[data-testid="edit-btn"]')!;

    editBtn.click();
    flushSync();

    expect(trailingClick).toHaveBeenCalledTimes(1);
    expect(rowClick).not.toHaveBeenCalled();
    expect(row.getAttribute('aria-expanded')).toBe('false');

    // Expand the row, then click inside detail — it must stay expanded.
    row.click();
    flushSync();
    expect(row.getAttribute('aria-expanded')).toBe('true');
    expect(rowClick).toHaveBeenCalledTimes(1);

    const detailInner = target.querySelector<HTMLElement>('[data-testid="detail-inner"]')!;
    detailInner.click();
    flushSync();

    expect(row.getAttribute('aria-expanded')).toBe('true');
    expect(rowClick).toHaveBeenCalledTimes(1);
  });

  it('renders an anchor element when href is set and not expandable', () => {
    const { target } = render(SegmentedRow, {
      title: 'View grant',
      href: '/grants/42'
    });

    const anchor = target.querySelector<HTMLAnchorElement>('a.seg-row');
    expect(anchor).not.toBeNull();
    expect(anchor?.getAttribute('href')).toBe('/grants/42');
    expect(anchor?.classList.contains('is-interactive')).toBe(true);
  });

  it('emits role="listitem" on non-interactive rows by default and omits it when listItem is false', () => {
    const { target: defaultTarget } = render(SegmentedRow, {
      title: 'Read-only item'
    });
    const defaultRow = defaultTarget.querySelector<HTMLElement>('.seg-row')!;
    expect(defaultRow.getAttribute('role')).toBe('listitem');

    const { target: unwrappedTarget } = render(SegmentedRow, {
      title: 'Wrapped item',
      listItem: false
    });
    const unwrappedRow = unwrappedTarget.querySelector<HTMLElement>('.seg-row')!;
    expect(unwrappedRow.hasAttribute('role')).toBe(false);
  });
});

describe('FilterBar', () => {
  const options: FilterOption[] = [
    { value: 'all', label: 'All', count: 14 },
    { value: 'pending', label: 'Pending', count: 3, tone: 'warning' },
    { value: 'cleared', label: 'Cleared', count: 11 }
  ];

  it('renders options with counts, updates active state, and fires onchange on click', () => {
    const onchange = vi.fn();
    const { target } = render(FilterBar, {
      options,
      value: 'all',
      onchange
    });

    const chips = Array.from(target.querySelectorAll<HTMLButtonElement>('button.filter-chip'));
    expect(chips).toHaveLength(3);
    expect(chips[0].textContent).toContain('All');
    expect(chips[0].textContent).toContain('14');
    expect(chips[0].getAttribute('aria-pressed')).toBe('true');

    expect(chips[1].textContent).toContain('Pending');
    expect(chips[1].textContent).toContain('3');
    expect(chips[1].getAttribute('aria-pressed')).toBe('false');

    chips[1].click();
    flushSync();

    expect(onchange).toHaveBeenCalledTimes(1);
    expect(onchange).toHaveBeenCalledWith('pending');
    expect(chips[1].getAttribute('aria-pressed')).toBe('true');
    expect(chips[0].getAttribute('aria-pressed')).toBe('false');
  });

  it('renders the search pill and clears input on clear click', () => {
    const { target } = render(FilterBar, {
      options,
      showSearch: true,
      search: 'motor',
      searchPlaceholder: 'Search expenses'
    });

    const input = target.querySelector<HTMLInputElement>('input.search-pill')!;
    expect(input).not.toBeNull();
    expect(input.value).toBe('motor');

    const clearBtn = target.querySelector<HTMLButtonElement>('button[aria-label="Clear search"]')!;
    expect(clearBtn).not.toBeNull();
    clearBtn.click();
    flushSync();

    expect(input.value).toBe('');
  });
});

describe('DataGrid', () => {
  interface Expense {
    id: string;
    vendor: string;
    amount: number;
  }

  const columns: DataGridColumn[] = [
    { key: 'vendor', label: 'Vendor', sortable: true },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true },
    { key: 'status', label: 'Status' }
  ];

  const rows: Expense[] = [
    { id: '1', vendor: 'McMaster-Carr', amount: 184.5 },
    { id: '2', vendor: 'REV Robotics', amount: 420.0 }
  ];

  it('renders header sort triggers and toggles sort direction on click', () => {
    const onsort = vi.fn();
    const row = createRawSnippet<[Expense, { expanded: boolean; toggle: () => void }]>(
      (getItem) => ({
        render: () => `<div><span>${getItem().vendor}</span><span>$${getItem().amount}</span></div>`
      })
    );

    const { target } = render(DataGrid, {
      columns,
      rows,
      rowKey: (item: Expense) => item.id,
      gridTemplate: 'minmax(0,2fr) 120px 100px',
      sortBy: 'amount',
      sortDir: 'desc',
      onsort,
      row
    });

    const sortButtons = Array.from(target.querySelectorAll<HTMLButtonElement>('.dg-sort-btn'));
    const headers = sortButtons.map((btn) => btn.closest<HTMLElement>('[role="columnheader"]')!);

    expect(sortButtons).toHaveLength(2);
    expect(sortButtons[0].textContent?.trim()).toBe('Vendor');
    expect(headers[0].getAttribute('aria-sort')).toBe('none');
    expect(sortButtons[1].textContent?.trim()).toBe('Amount');
    expect(headers[1].getAttribute('aria-sort')).toBe('descending');

    // Clicking active 'amount' column flips desc -> asc
    sortButtons[1].click();
    flushSync();

    expect(onsort).toHaveBeenCalledWith('amount', 'asc');
    expect(headers[1].getAttribute('aria-sort')).toBe('ascending');

    // Clicking 'amount' again flips asc -> desc
    sortButtons[1].click();
    flushSync();

    expect(onsort).toHaveBeenCalledWith('amount', 'desc');
    expect(headers[1].getAttribute('aria-sort')).toBe('descending');

    // Clicking a different column ('vendor') selects it with 'desc'
    sortButtons[0].click();
    flushSync();

    expect(onsort).toHaveBeenCalledWith('vendor', 'desc');
    expect(headers[0].getAttribute('aria-sort')).toBe('descending');
    expect(headers[1].getAttribute('aria-sort')).toBe('none');
  });

  it('expands row detail on row click and closes via close helper', async () => {
    const row = createRawSnippet<[Expense, { expanded: boolean; toggle: () => void }]>(
      (getItem) => ({
        render: () => `<div>${getItem().vendor}</div>`
      })
    );
    const detail = createRawSnippet<[Expense, { close: () => void }]>((getItem, getApi) => ({
      render: () =>
        `<div data-testid="dg-detail">Detail for ${getItem().vendor}<button type="button" data-testid="dg-close">Close</button></div>`,
      setup: (node) => {
        const btn = node.querySelector('[data-testid="dg-close"]');
        const onClick = () => getApi().close();
        btn?.addEventListener('click', onClick);
        return () => btn?.removeEventListener('click', onClick);
      }
    }));

    const { target } = render(DataGrid, {
      columns,
      rows,
      rowKey: (item: Expense) => item.id,
      row,
      detail
    });

    const segRows = Array.from(target.querySelectorAll<HTMLElement>('.seg-row'));
    expect(segRows).toHaveLength(2);

    segRows[0].click();
    flushSync();

    expect(segRows[0].classList.contains('is-expanded')).toBe(true);
    expect(target.querySelector('[data-testid="dg-detail"]')?.textContent).toContain(
      'McMaster-Carr'
    );

    target.querySelector<HTMLButtonElement>('[data-testid="dg-close"]')?.click();
    flushSync();
    await flushTransitions();

    expect(segRows[0].classList.contains('is-expanded')).toBe(false);
    expect(target.querySelector('[data-testid="dg-detail"]')).toBeNull();
  });

  it('renders mobile sort selector and direction toggle and emits onsort', () => {
    const onsort = vi.fn();
    const row = createRawSnippet<[Expense, { expanded: boolean; toggle: () => void }]>(
      (getItem) => ({
        render: () => `<div>${getItem().vendor}</div>`
      })
    );

    const { target } = render(DataGrid, {
      columns,
      rows,
      rowKey: (item: Expense) => item.id,
      sortBy: 'vendor',
      sortDir: 'desc',
      onsort,
      row
    });

    const select = target.querySelector<HTMLSelectElement>('select[aria-label="Sort by"]')!;
    expect(select).not.toBeNull();
    select.value = 'amount';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
    expect(onsort).toHaveBeenCalledWith('amount', 'desc');

    const dirBtn = target.querySelector<HTMLButtonElement>('button[aria-label="Sort ascending"]')!;
    expect(dirBtn).not.toBeNull();
    dirBtn.click();
    flushSync();
    expect(onsort).toHaveBeenCalledWith('amount', 'asc');
  });

  it('exposes exactly one listitem per record in a read-only three-row grid', () => {
    const threeRows: Expense[] = [
      { id: '1', vendor: 'McMaster-Carr', amount: 184.5 },
      { id: '2', vendor: 'REV Robotics', amount: 420.0 },
      { id: '3', vendor: 'WestCoast Products', amount: 95.25 }
    ];
    const row = createRawSnippet<[Expense, { expanded: boolean; toggle: () => void }]>(
      (getItem) => ({
        render: () => `<div>${getItem().vendor}</div>`
      })
    );

    const { target } = render(DataGrid, {
      columns,
      rows: threeRows,
      rowKey: (item: Expense) => item.id,
      ariaLabel: 'Read-only expenses',
      row
    });

    const list = target.querySelector<HTMLElement>('[role="list"]')!;
    expect(list).not.toBeNull();

    const listItems = Array.from(list.querySelectorAll<HTMLElement>('[role="listitem"]'));
    expect(listItems).toHaveLength(3);
    expect(list.querySelectorAll('[role="listitem"] [role="listitem"]')).toHaveLength(0);
    expect(Array.from(list.children).every((child) => child.getAttribute('role') === 'listitem')).toBe(
      true
    );
    expect(list.querySelectorAll('[role="button"]')).toHaveLength(0);
  });

  it('keeps one listitem per record while preserving controls on interactive and expandable rows', () => {
    const threeRows: Expense[] = [
      { id: '1', vendor: 'McMaster-Carr', amount: 184.5 },
      { id: '2', vendor: 'REV Robotics', amount: 420.0 },
      { id: '3', vendor: 'WestCoast Products', amount: 95.25 }
    ];
    const row = createRawSnippet<[Expense, { expanded: boolean; toggle: () => void }]>(
      (getItem) => ({
        render: () => `<div>${getItem().vendor}</div>`
      })
    );

    // Interactive grid with onrowclick
    const onrowclick = vi.fn();
    const { target: interactiveTarget } = render(DataGrid, {
      columns,
      rows: threeRows,
      rowKey: (item: Expense) => item.id,
      interactive: true,
      onrowclick,
      row
    });

    const interactiveList = interactiveTarget.querySelector<HTMLElement>('[role="list"]')!;
    expect(interactiveList.querySelectorAll('[role="listitem"]')).toHaveLength(3);
    expect(interactiveList.querySelectorAll('[role="listitem"] [role="listitem"]')).toHaveLength(0);

    const interactiveButtons = Array.from(
      interactiveList.querySelectorAll<HTMLElement>('[role="listitem"] > [role="button"]')
    );
    expect(interactiveButtons).toHaveLength(3);
    expect(interactiveButtons.every((btn) => btn.getAttribute('tabindex') === '0')).toBe(true);

    interactiveButtons[1].click();
    flushSync();
    expect(onrowclick).toHaveBeenCalledTimes(1);
    expect(onrowclick).toHaveBeenCalledWith(threeRows[1]);

    // Expandable grid with detail snippet
    const detail = createRawSnippet<[Expense, { close: () => void }]>((getItem) => ({
      render: () => `<div data-testid="expand-detail">${getItem().vendor} details</div>`
    }));
    const { target: expandableTarget } = render(DataGrid, {
      columns,
      rows: threeRows,
      rowKey: (item: Expense) => item.id,
      row,
      detail
    });

    const expandableList = expandableTarget.querySelector<HTMLElement>('[role="list"]')!;
    expect(expandableList.querySelectorAll('[role="listitem"]')).toHaveLength(3);
    expect(expandableList.querySelectorAll('[role="listitem"] [role="listitem"]')).toHaveLength(0);

    const expandButtons = Array.from(
      expandableList.querySelectorAll<HTMLElement>('[role="listitem"] > [role="button"]')
    );
    expect(expandButtons).toHaveLength(3);
    expect(expandButtons.every((btn) => btn.getAttribute('aria-expanded') === 'false')).toBe(true);

    expandButtons[2].click();
    flushSync();
    expect(expandButtons[2].getAttribute('aria-expanded')).toBe('true');
    expect(expandableTarget.querySelector('[data-testid="expand-detail"]')?.textContent).toBe(
      'WestCoast Products details'
    );

    // Mixed grid where only one row is interactive via predicate
    const { target: mixedTarget } = render(DataGrid, {
      columns,
      rows: threeRows,
      rowKey: (item: Expense) => item.id,
      interactive: (item: Expense) => item.id === '2',
      row
    });

    const mixedList = mixedTarget.querySelector<HTMLElement>('[role="list"]')!;
    expect(mixedList.querySelectorAll('[role="listitem"]')).toHaveLength(3);
    expect(mixedList.querySelectorAll('[role="listitem"] [role="listitem"]')).toHaveLength(0);
    expect(mixedList.querySelectorAll('[role="button"]')).toHaveLength(1);
  });
});

describe('FilterPopover', () => {
  it('opens on trigger click, closes on Escape and outside click, and fires onclear', async () => {
    const onclear = vi.fn();
    const children = createRawSnippet(() => ({
      render: () => `<div data-testid="popover-fields">Category filter</div>`
    }));

    const { target } = render(FilterPopover, {
      activeCount: 2,
      onclear,
      children
    });

    const trigger = target.querySelector<HTMLButtonElement>('button.filter-chip')!;
    expect(trigger.textContent).toContain('Filters');
    expect(trigger.textContent).toContain('2');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    flushSync();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(target.querySelector('[role="dialog"]')).not.toBeNull();
    expect(target.querySelector('[data-testid="popover-fields"]')).not.toBeNull();

    const clearBtn = Array.from(target.querySelectorAll<HTMLButtonElement>('button')).find(
      (btn) => btn.textContent?.trim() === 'Clear'
    );
    expect(clearBtn).not.toBeUndefined();
    clearBtn?.click();
    flushSync();
    expect(onclear).toHaveBeenCalledTimes(1);

    // Escape closes the popover
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    flushSync();
    await flushTransitions();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    // Reopen and verify outside click closes it
    trigger.click();
    flushSync();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    document.body.click();
    flushSync();
    await flushTransitions();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});
