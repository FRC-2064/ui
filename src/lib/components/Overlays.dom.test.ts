import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';
import M3Drawer from './M3Drawer.svelte';
import M3Modal from './M3Modal.svelte';
import FilterPopover from './FilterPopover.svelte';

// jsdom does not implement Web Animations API, which Svelte 5 transitions
// (`fade`, `fly`, `scale`) call directly.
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
const containers: HTMLElement[] = [];

function createAppContainer() {
  const container = document.createElement('div');
  document.body.append(container);
  containers.push(container);
  return container;
}

function mountIn<Props extends Record<string, unknown>>(
  target: HTMLElement,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  Component: any,
  props: Props
) {
  const instance = mount(Component, { target, props });
  flushSync();
  mounted.push({ instance, target });
  return instance;
}

function makeVisibleForFocusTrap(root: ParentNode) {
  for (const el of root.querySelectorAll<HTMLElement>('button, input, a[href], [tabindex]')) {
    Object.defineProperty(el, 'offsetParent', { value: document.body, configurable: true });
  }
}

function pressEscape(
  target: EventTarget = window,
  init: Partial<KeyboardEventInit> = {}
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true,
    ...init
  });
  target.dispatchEvent(event);
  flushSync();
  return event;
}

afterEach(() => {
  while (mounted.length > 0) {
    const entry = mounted.pop()!;
    unmount(entry.instance);
  }
  while (containers.length > 0) {
    containers.pop()!.remove();
  }
});

describe('Stacked overlays Escape handling', () => {
  it('closes only the modal on first Escape, restores focus to its opener in the drawer, and closes the drawer on the second Escape', async () => {
    const app = createAppContainer();
    const state = new SvelteMap<string, boolean>([
      ['drawer', false],
      ['modal', false]
    ]);

    const openDrawerBtn = document.createElement('button');
    openDrawerBtn.type = 'button';
    openDrawerBtn.textContent = 'Open drawer';
    app.append(openDrawerBtn);
    makeVisibleForFocusTrap(app);

    const onDrawerClose = vi.fn(() => {
      state.set('drawer', false);
    });
    const onModalClose = vi.fn(() => {
      state.set('modal', false);
    });

    const drawerBody = createRawSnippet(() => ({
      render: () => `<button type="button" data-testid="open-modal-btn">Delete item</button>`
    }));
    const modalBody = createRawSnippet(() => ({
      render: () => `<button type="button" data-testid="confirm-btn">Confirm</button>`
    }));

    mountIn(app, M3Drawer, {
      get open() {
        return state.get('drawer') ?? false;
      },
      title: 'Edit expense',
      onclose: onDrawerClose,
      children: drawerBody
    });

    mountIn(app, M3Modal, {
      get open() {
        return state.get('modal') ?? false;
      },
      title: 'Confirm delete',
      onclose: onModalClose,
      children: modalBody
    });

    // 1. Focus page trigger and open the drawer.
    openDrawerBtn.focus();
    expect(document.activeElement).toBe(openDrawerBtn);

    state.set('drawer', true);
    flushSync();
    makeVisibleForFocusTrap(app);

    const drawerDialog = app.querySelector<HTMLElement>('[role="dialog"][aria-label="Edit expense"]')!;
    expect(drawerDialog).not.toBeNull();
    const openModalBtn = drawerDialog.querySelector<HTMLButtonElement>('[data-testid="open-modal-btn"]')!;
    expect(openModalBtn).not.toBeNull();

    // 2. Focus the modal opener inside the drawer and open the modal on top.
    openModalBtn.focus();
    expect(document.activeElement).toBe(openModalBtn);

    state.set('modal', true);
    flushSync();
    makeVisibleForFocusTrap(app);

    const modalDialog = app.querySelector<HTMLElement>('[role="dialog"][aria-label="Confirm delete"]')!;
    expect(modalDialog).not.toBeNull();
    expect(modalDialog.contains(document.activeElement)).toBe(true);

    // 3. First Escape closes ONLY the modal and restores focus to its opener in the drawer.
    pressEscape();
    await flushTransitions();

    expect(onModalClose).toHaveBeenCalledTimes(1);
    expect(onDrawerClose).not.toHaveBeenCalled();
    expect(app.querySelector('[role="dialog"][aria-label="Confirm delete"]')).toBeNull();
    expect(app.querySelector('[role="dialog"][aria-label="Edit expense"]')).not.toBeNull();
    expect(document.activeElement).toBe(openModalBtn);

    // 4. Second Escape closes the drawer and restores focus to the page opener.
    pressEscape();
    await flushTransitions();

    expect(onDrawerClose).toHaveBeenCalledTimes(1);
    expect(app.querySelector('[role="dialog"][aria-label="Edit expense"]')).toBeNull();
    expect(document.activeElement).toBe(openDrawerBtn);
  });

  it('closes the most recently opened overlay even when modal is mounted before drawer', async () => {
    const app = createAppContainer();
    const state = new SvelteMap<string, boolean>([
      ['drawer', false],
      ['modal', false]
    ]);

    const onDrawerClose = vi.fn(() => {
      state.set('drawer', false);
    });
    const onModalClose = vi.fn(() => {
      state.set('modal', false);
    });

    // Mount modal BEFORE drawer (same DOM order as examples/modal-drawer/Example.svelte).
    mountIn(app, M3Modal, {
      get open() {
        return state.get('modal') ?? false;
      },
      title: 'Confirm modal',
      onclose: onModalClose
    });
    mountIn(app, M3Drawer, {
      get open() {
        return state.get('drawer') ?? false;
      },
      title: 'Editor drawer',
      onclose: onDrawerClose
    });

    // Open modal first, then drawer on top: Escape must close drawer first.
    state.set('modal', true);
    flushSync();
    state.set('drawer', true);
    flushSync();

    pressEscape();
    await flushTransitions();

    expect(onDrawerClose).toHaveBeenCalledTimes(1);
    expect(onModalClose).not.toHaveBeenCalled();
    expect(app.querySelector('[role="dialog"][aria-label="Editor drawer"]')).toBeNull();
    expect(app.querySelector('[role="dialog"][aria-label="Confirm modal"]')).not.toBeNull();

    pressEscape();
    await flushTransitions();

    expect(onModalClose).toHaveBeenCalledTimes(1);
    expect(app.querySelector('[role="dialog"][aria-label="Confirm modal"]')).toBeNull();
  });

  it('closes a FilterPopover inside an open drawer before closing the drawer', async () => {
    const app = createAppContainer();
    const state = new SvelteMap<string, boolean>([
      ['drawer', false],
      ['popover', false]
    ]);

    const onDrawerClose = vi.fn(() => {
      state.set('drawer', false);
    });

    const drawerBody = createRawSnippet(() => ({
      render: () => `<div data-testid="popover-slot"></div>`
    }));

    mountIn(app, M3Drawer, {
      get open() {
        return state.get('drawer') ?? false;
      },
      title: 'Filters drawer',
      onclose: onDrawerClose,
      children: drawerBody
    });

    state.set('drawer', true);
    flushSync();

    const slot = app.querySelector<HTMLElement>('[data-testid="popover-slot"]')!;
    const popoverContent = createRawSnippet(() => ({
      render: () => `<p data-testid="popover-body">Status options</p>`
    }));

    mountIn(slot, FilterPopover, {
      label: 'Status',
      children: popoverContent
    });

    const trigger = slot.querySelector<HTMLButtonElement>('button.filter-chip')!;
    trigger.click();
    flushSync();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');

    // First Escape closes only the popover and restores focus to its trigger inside the drawer.
    pressEscape();
    await flushTransitions();

    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    expect(onDrawerClose).not.toHaveBeenCalled();
    expect(app.querySelector('[role="dialog"][aria-label="Filters drawer"]')).not.toBeNull();

    // Second Escape closes the drawer.
    pressEscape();
    await flushTransitions();

    expect(onDrawerClose).toHaveBeenCalledTimes(1);
    expect(app.querySelector('[role="dialog"][aria-label="Filters drawer"]')).toBeNull();
  });

  it('ignores Escape when defaultPrevented by an inner control or when key repeats', async () => {
    const app = createAppContainer();
    const state = new SvelteMap<string, boolean>([['modal', true]]);
    const onModalClose = vi.fn(() => {
      state.set('modal', false);
    });

    const modalBody = createRawSnippet(() => ({
      render: () => `<input type="text" data-testid="inner-input" />`,
      setup: (node) => {
        const onKeydown = (e: Event) => {
          if (e instanceof KeyboardEvent && e.key === 'Escape') e.preventDefault();
        };
        node.addEventListener('keydown', onKeydown);
        return () => node.removeEventListener('keydown', onKeydown);
      }
    }));

    mountIn(app, M3Modal, {
      get open() {
        return state.get('modal') ?? false;
      },
      title: 'Inline edit',
      onclose: onModalClose,
      children: modalBody
    });

    const input = app.querySelector<HTMLInputElement>('[data-testid="inner-input"]')!;
    pressEscape(input);
    expect(onModalClose).not.toHaveBeenCalled();

    // Repeated Escape keydown events are ignored.
    pressEscape(window, { repeat: true });
    expect(onModalClose).not.toHaveBeenCalled();

    // A normal Escape on window closes the modal.
    pressEscape(window);
    await flushTransitions();
    expect(onModalClose).toHaveBeenCalledTimes(1);
  });

  it('cleans up stack entry when a topmost overlay unmounts while open', async () => {
    const app = createAppContainer();
    const state = new SvelteMap<string, boolean>([
      ['drawer', true],
      ['modal', true]
    ]);
    const onDrawerClose = vi.fn(() => {
      state.set('drawer', false);
    });
    const onModalClose = vi.fn(() => {
      state.set('modal', false);
    });

    mountIn(app, M3Drawer, {
      get open() {
        return state.get('drawer') ?? false;
      },
      title: 'Base drawer',
      onclose: onDrawerClose
    });

    const modalInstance = mountIn(app, M3Modal, {
      get open() {
        return state.get('modal') ?? false;
      },
      title: 'Temporary modal',
      onclose: onModalClose
    });

    // Unmount modal directly without toggling `open` to false first.
    unmount(modalInstance);
    mounted.pop();
    flushSync();

    pressEscape();
    await flushTransitions();

    expect(onModalClose).not.toHaveBeenCalled();
    expect(onDrawerClose).toHaveBeenCalledTimes(1);
  });

  it('keeps stack order when lower overlay props update while a higher overlay is open', async () => {
    const app = createAppContainer();
    const openState = new SvelteMap<string, boolean>([
      ['drawer', true],
      ['modal', false]
    ]);
    const closeHandlers = new SvelteMap<string, () => void>();

    const initialDrawerClose = vi.fn(() => {
      openState.set('drawer', false);
    });
    const updatedDrawerClose = vi.fn(() => {
      openState.set('drawer', false);
    });
    const onModalClose = vi.fn(() => {
      openState.set('modal', false);
    });
    closeHandlers.set('drawer', initialDrawerClose);

    mountIn(app, M3Drawer, {
      get open() {
        return openState.get('drawer') ?? false;
      },
      title: 'Editor drawer',
      get onclose() {
        return closeHandlers.get('drawer')!;
      }
    });

    mountIn(app, M3Modal, {
      get open() {
        return openState.get('modal') ?? false;
      },
      title: 'Confirm modal',
      onclose: onModalClose
    });

    // Open modal on top of drawer, then update the drawer's onclose prop.
    openState.set('modal', true);
    flushSync();

    closeHandlers.set('drawer', updatedDrawerClose);
    flushSync();

    // First Escape must still close the modal, not the drawer.
    pressEscape();
    await flushTransitions();

    expect(onModalClose).toHaveBeenCalledTimes(1);
    expect(initialDrawerClose).not.toHaveBeenCalled();
    expect(updatedDrawerClose).not.toHaveBeenCalled();

    // Second Escape closes the drawer using its latest onclose handler.
    pressEscape();
    await flushTransitions();

    expect(initialDrawerClose).not.toHaveBeenCalled();
    expect(updatedDrawerClose).toHaveBeenCalledTimes(1);
  });
});
