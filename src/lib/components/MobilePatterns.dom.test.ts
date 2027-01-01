import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import PageHeader from './PageHeader.svelte';
import FilterDrawer from './FilterDrawer.svelte';
import Directory from './Directory.svelte';
import ActionMenu, { type ActionMenuItem } from './ActionMenu.svelte';
import M3Drawer from './M3Drawer.svelte';
import M3Modal from './M3Modal.svelte';
import BottomNav from './BottomNav.svelte';
import DataGrid, { type DataGridColumn } from './DataGrid.svelte';
import FilterBar, { type FilterOption } from './FilterBar.svelte';
import SegmentedToggle from './SegmentedToggle.svelte';
import type { NavItem } from '../nav';

// jsdom does not implement Web Animations API, which Svelte 5 transitions call.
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
    queueMicrotask(() => anim.finish());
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

describe('PageHeader compactMobile', () => {
  it('renders responsive compact mobile classes and hides description below md', () => {
    const { target } = render(PageHeader, {
      title: 'Expenses',
      description: 'Every team purchase request this season.',
      compactMobile: true
    });

    const h1 = target.querySelector('h1')!;
    expect(h1.textContent).toBe('Expenses');
    expect(h1.classList.contains('page-header-title')).toBe(true);

    const desc = target.querySelector('p')!;
    expect(desc.textContent).toContain('Every team purchase request');
    expect(desc.classList.contains('hidden')).toBe(true);
    expect(desc.classList.contains('md:block')).toBe(true);
  });

  it('keeps stat visible on mobile when compactMobile is enabled', () => {
    const { target } = render(PageHeader, {
      title: 'Scouting',
      stat: 'Qual 14 · 5 teams',
      compactMobile: true
    });

    const mobileStat = target.querySelector('p.md\\:hidden');
    expect(mobileStat?.textContent?.trim()).toBe('Qual 14 · 5 teams');
  });
});

describe('FilterDrawer', () => {
  const columns: DataGridColumn[] = [
    { key: 'epa', label: 'Est. pts', sortable: true },
    { key: 'team', label: 'Team', sortable: true },
    { key: 'notes', label: 'Notes' }
  ];

  it('opens drawer, tracks active + sort change count, sorts, and resets', async () => {
    const onclear = vi.fn();
    const onsort = vi.fn();
    const children = createRawSnippet(() => ({
      render: () => `<p data-testid="drawer-filter">Drivetrain chips</p>`
    }));

    const { target } = render(FilterDrawer, {
      columns,
      defaultSort: 'epa',
      sortBy: 'team',
      sortDir: 'desc',
      activeCount: 1,
      count: 3,
      resultLabel: 'team',
      resultLabelPlural: 'teams',
      onclear,
      onsort,
      children
    });

    const trigger = target.querySelector<HTMLButtonElement>('button.filter-chip')!;
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    // 1 active filter + 1 non-default sort = 2
    expect(trigger.textContent).toContain('2');

    trigger.click();
    flushSync();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const dialog = target.querySelector('[role="dialog"]')!;
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('aria-label')).toBe('Sort and filter');
    expect(target.querySelector('[data-testid="drawer-filter"]')).not.toBeNull();

    // Direction button toggles desc -> asc
    const dirBtn = target.querySelector<HTMLButtonElement>('button[aria-label="Sort ascending"]')!;
    dirBtn.click();
    flushSync();
    expect(onsort).toHaveBeenCalledWith('team', 'asc');

    // Reset restores defaultSort & calls onclear
    const resetBtn = Array.from(target.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === 'Reset'
    )!;
    resetBtn.click();
    flushSync();
    expect(onclear).toHaveBeenCalledTimes(1);
    expect(onsort).toHaveBeenLastCalledWith('epa', 'desc');

    // Confirm button shows count & closes drawer
    const showBtn = Array.from(target.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Show 3 teams')
    )!;
    expect(showBtn).not.toBeUndefined();
    showBtn.click();
    flushSync();
    await flushTransitions();

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('Directory', () => {
  interface Team {
    id: string;
    name: string;
    notes: string;
  }

  const teams: Team[] = [
    { id: '9901', name: 'Cloudforest Bots', notes: 'Swerve drive' },
    { id: '9902', name: 'Fern Mechanics', notes: 'Shallow climb' }
  ];

  const summary = createRawSnippet<[Team, { expanded: boolean; isPhone: boolean }]>((getItem) => ({
    render: () => `<span data-testid="dir-summary">${getItem().name}</span>`
  }));

  const details = createRawSnippet<[Team]>((getItem) => ({
    render: () => `<span data-testid="dir-detail">${getItem().notes}</span>`
  }));

  it('renders a card grid with details visible in grid mode', () => {
    const { target } = render(Directory, {
      items: teams,
      itemKey: (t: Team) => t.id,
      ariaLabel: 'Pit directory',
      mode: 'grid',
      animate: false,
      summary,
      details
    });

    const cards = target.querySelectorAll('article.card');
    expect(cards).toHaveLength(2);
    expect(target.querySelectorAll('[data-testid="dir-detail"]')).toHaveLength(2);
  });

  it('renders an expandable SegmentedList in list mode', () => {
    const { target } = render(Directory, {
      items: teams,
      itemKey: (t: Team) => t.id,
      ariaLabel: 'Pit directory',
      mode: 'list',
      animate: false,
      summary,
      details
    });

    expect(target.querySelector('.seg-list')).not.toBeNull();
    const rows = Array.from(target.querySelectorAll<HTMLElement>('.seg-row'));
    expect(rows).toHaveLength(2);
    expect(target.querySelectorAll('[data-testid="dir-detail"]')).toHaveLength(0);

    rows[0].click();
    flushSync();

    expect(rows[0].getAttribute('aria-expanded')).toBe('true');
    expect(target.querySelector('[data-testid="dir-detail"]')?.textContent).toBe('Swerve drive');
  });

  it('renders empty state when items array is empty', () => {
    const empty = createRawSnippet(() => ({
      render: () => `<div data-testid="dir-empty">No teams</div>`
    }));

    const { target } = render(Directory, {
      items: [] as Team[],
      itemKey: (t: Team) => t.id,
      summary,
      empty
    });

    expect(target.querySelector('[data-testid="dir-empty"]')).not.toBeNull();
  });
});

describe('ActionMenu', () => {
  it('opens menu, supports keyboard navigation & Escape focus restoration, and invokes actions', async () => {
    const onExport = vi.fn();
    const onReset = vi.fn();
    const items: ActionMenuItem[] = [
      { label: 'Export CSV', onclick: onExport },
      { label: 'Open docs', href: '/docs' },
      { label: 'Reset match', tone: 'danger', onclick: onReset }
    ];

    const { target } = render(ActionMenu, {
      label: 'More actions',
      items
    });

    const trigger = target.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')!;
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    trigger.click();
    flushSync();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const menu = target.querySelector<HTMLElement>('[role="menu"]')!;
    expect(menu).not.toBeNull();
    const menuItems = Array.from(menu.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    expect(menuItems).toHaveLength(3);
    expect(menuItems[1].tagName).toBe('A');
    expect(menuItems[2].getAttribute('style')).toContain('var(--color-error)');

    // ArrowDown focuses first item, End focuses last
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(menuItems[0]);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(menuItems[2]);

    // Escape closes and returns focus to trigger
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    flushSync();
    await flushTransitions();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);

    // Reopen and click Export CSV
    trigger.click();
    flushSync();
    target.querySelector<HTMLButtonElement>('[role="menuitem"]')!.click();
    flushSync();
    await flushTransitions();

    expect(onExport).toHaveBeenCalledTimes(1);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('M3Drawer & M3Modal mobile features', () => {
  it('renders M3Drawer as a bottom sheet when side="bottom"', () => {
    const onclose = vi.fn();
    const children = createRawSnippet(() => ({
      render: () => `<p>Sheet content</p>`
    }));

    const { target } = render(M3Drawer, {
      open: true,
      title: 'Match notes',
      description: 'Offline note sync',
      hideDescriptionOnMobile: true,
      side: 'bottom',
      onclose,
      children
    });

    const dialog = target.querySelector<HTMLElement>('[role="dialog"]')!;
    expect(dialog.getAttribute('data-side')).toBe('bottom');
    expect(dialog.className).toContain('rounded-t-[28px]');

    const desc = target.querySelector('p.type-body')!;
    expect(desc.classList.contains('hidden')).toBe(true);
    expect(desc.classList.contains('md:block')).toBe(true);

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(onclose).toHaveBeenCalledTimes(1);
  });

  it('renders M3Modal optional footer and hideDescriptionOnMobile', () => {
    const onclose = vi.fn();
    const children = createRawSnippet(() => ({
      render: () => `<p>Form fields</p>`
    }));
    const footer = createRawSnippet(() => ({
      render: () => `<button type="button" data-testid="modal-save">Save</button>`
    }));

    const { target } = render(M3Modal, {
      open: true,
      title: 'Edit team',
      description: 'Details synced to all scouts.',
      hideDescriptionOnMobile: true,
      onclose,
      children,
      footer
    });

    expect(target.querySelector('[data-testid="modal-save"]')).not.toBeNull();
    const desc = target.querySelector('p.type-body')!;
    expect(desc.classList.contains('hidden')).toBe(true);
    expect(desc.classList.contains('md:block')).toBe(true);
  });
});

describe('BottomNav, DataGrid, FilterBar & SegmentedToggle mobile props', () => {
  it('filters hideOnMobile and uses mobileLabel in BottomNav', () => {
    const items: NavItem[] = [
      { href: '/dashboard', label: 'Dashboard', mobileLabel: 'Home' },
      { href: '/money', label: 'Expenses', badge: 2 },
      { href: '/admin', label: 'Admin', hideOnMobile: true }
    ];

    const { target } = render(BottomNav, { items, pathname: '/dashboard' });
    const links = Array.from(target.querySelectorAll<HTMLAnchorElement>('a.bottom-nav-item'));
    expect(links).toHaveLength(2);
    expect(links[0].textContent?.trim()).toBe('Home');
    expect(links[0].getAttribute('aria-label')).toBe('Dashboard');
    expect(links[0].getAttribute('aria-current')).toBe('page');
    expect(links[1].textContent).toContain('Expenses');
    expect(links[1].getAttribute('aria-label')).toBe('Expenses (2)');
  });

  it('omits mobile sort dropdown in DataGrid when hideMobileSort is true', () => {
    const columns: DataGridColumn[] = [
      { key: 'team', label: 'Team', sortable: true },
      { key: 'epa', label: 'EPA', sortable: true }
    ];
    const row = createRawSnippet<[{ id: string; team: string }, { expanded: boolean; toggle: () => void }]>(
      (getItem) => ({ render: () => `<span>${getItem().team}</span>` })
    );

    const { target } = render(DataGrid, {
      columns,
      rows: [{ id: '1', team: '9901' }],
      rowKey: (r: { id: string }) => r.id,
      hideMobileSort: true,
      row
    });

    expect(target.querySelector('select[aria-label="Sort by"]')).toBeNull();
    expect(target.querySelectorAll('.dg-sort-btn')).toHaveLength(2);
  });

  it('supports mobileOptions="select" and "scroll" in FilterBar', () => {
    const options: FilterOption[] = [
      { value: 'all', label: 'All', count: 5 },
      { value: 'swerve', label: 'Swerve', count: 3 }
    ];
    const onchange = vi.fn();

    const { target: selectTarget } = render(FilterBar, {
      options,
      value: 'all',
      mobileOptions: 'select',
      optionsLabel: 'Filter drivetrain',
      onchange
    });

    const select = selectTarget.querySelector<HTMLSelectElement>('select[aria-label="Filter drivetrain"]')!;
    expect(select).not.toBeNull();
    select.value = 'swerve';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
    expect(onchange).toHaveBeenCalledWith('swerve');

    const { target: scrollTarget } = render(FilterBar, {
      options,
      value: 'all',
      mobileOptions: 'scroll'
    });
    expect(scrollTarget.querySelector('.filter-chips-scroll')).not.toBeNull();
  });

  it('applies .segmented-tabs when SegmentedToggle has responsive=true', () => {
    const { target } = render(SegmentedToggle, {
      options: [
        { value: 'a', label: 'Match' },
        { value: 'b', label: 'Pits', badge: 3 },
        { value: 'c', label: 'Ranks' }
      ],
      value: 'a',
      responsive: true,
      ariaLabel: 'Tabs'
    });

    const container = target.querySelector('.segmented')!;
    expect(container.classList.contains('segmented-tabs')).toBe(true);
    expect(container.querySelector('.segmented-badge')?.textContent?.trim()).toBe('3');
    expect(container.querySelector('.segmented-badge-alert')).toBeNull();
  });
});
