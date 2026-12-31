<script lang="ts" module>
  import type { ComponentType } from 'svelte';

  export type ActionMenuItem = {
    label: string;
    icon?: ComponentType;
    tone?: 'default' | 'danger';
    disabled?: boolean;
  } & (
    | { href: string; target?: string; rel?: string; onclick?: () => void }
    | { onclick: () => void }
  );
</script>

<script lang="ts">
  import { Ellipsis } from 'lucide-svelte';
  import { scale } from 'svelte/transition';
  import { dur, fastSpatial, emphasizedAccel } from '../motion';

  /**
   * Compact overflow action menu (`⋯`) for keeping phone headers and list rows
   * uncluttered while keeping secondary actions one tap away.
   */
  interface Props {
    label: string;
    items: ActionMenuItem[];
    align?: 'left' | 'right';
    size?: 'sm' | 'md';
    open?: boolean;
    class?: string;
  }

  let {
    label,
    items,
    align = 'right',
    size = 'md',
    open = $bindable(false),
    class: className = ''
  }: Props = $props();

  let rootEl = $state<HTMLDivElement | null>(null);
  let triggerEl = $state<HTMLButtonElement | null>(null);
  let menuEl = $state<HTMLDivElement | null>(null);
  let shiftPx = $state(0);

  function close(restoreFocus = false) {
    open = false;
    if (restoreFocus) {
      triggerEl?.focus();
    }
  }

  function toggle() {
    if (open) {
      close(false);
      return;
    }

    // Clamp the 12rem menu inside the viewport when toolbars wrap on narrow phones.
    if (triggerEl && typeof window !== 'undefined') {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const menuWidth = 12 * rem;
      const pad = 16;
      const rect = triggerEl.getBoundingClientRect();

      if (align === 'right') {
        shiftPx = Math.max(0, menuWidth + pad - rect.right);
      } else {
        shiftPx = Math.max(0, rect.left + menuWidth + pad - window.innerWidth);
      }
    } else {
      shiftPx = 0;
    }

    open = true;
  }

  function handleWindowPointerDown(e: Event) {
    if (!open || !rootEl) return;
    const target = e.target;
    if (target instanceof Node && !rootEl.contains(target)) {
      close(false);
    }
  }

  function handleWindowFocusIn(e: FocusEvent) {
    if (!open || !rootEl) return;
    const target = e.target;
    if (target instanceof Node && !rootEl.contains(target)) {
      close(false);
    }
  }

  function focusableMenuItems(): HTMLElement[] {
    if (!menuEl) return [];
    return Array.from(
      menuEl.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled]):not([aria-disabled="true"])')
    );
  }

  function handleKeydown(e: KeyboardEvent) {
    if (!open) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
      return;
    }

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
      const entries = focusableMenuItems();
      if (entries.length === 0) return;
      e.preventDefault();

      const activeIndex = entries.indexOf(document.activeElement as HTMLElement);
      if (e.key === 'Home') {
        entries[0].focus();
      } else if (e.key === 'End') {
        entries[entries.length - 1].focus();
      } else if (e.key === 'ArrowDown') {
        entries[(activeIndex + 1 + entries.length) % entries.length].focus();
      } else {
        entries[(activeIndex - 1 + entries.length) % entries.length].focus();
      }
    }
  }
</script>

<svelte:window
  onpointerdown={handleWindowPointerDown}
  onfocusin={handleWindowFocusIn}
  onkeydown={handleKeydown}
/>

<div class={`relative inline-block shrink-0 ${className}`.trim()} bind:this={rootEl}>
  <button
    bind:this={triggerEl}
    type="button"
    class={size === 'sm' ? 'icon-btn icon-btn-sm' : 'icon-btn'}
    aria-label={label}
    title={label}
    aria-haspopup="menu"
    aria-expanded={open}
    onclick={toggle}
  >
    <Ellipsis size={size === 'sm' ? 18 : 20} aria-hidden="true" />
  </button>

  {#if open}
    <div
      bind:this={menuEl}
      role="menu"
      aria-label={label}
      class={`absolute top-full z-40 mt-1 w-48 max-w-[calc(100vw-2rem)] p-1.5 ${
        align === 'left' ? 'left-0 origin-top-left' : 'right-0 origin-top-right'
      }`}
      style:right={align === 'right' && shiftPx > 0 ? `-${shiftPx}px` : undefined}
      style:left={align === 'left' && shiftPx > 0 ? `-${shiftPx}px` : undefined}
      style="background: var(--color-surface-container-high); color: var(--color-on-surface); border-radius: var(--shape-l); box-shadow: var(--elev-3);"
      in:scale={{ duration: dur.fastSpatial, start: 0.94, opacity: 0, easing: fastSpatial }}
      out:scale={{ duration: dur.fastEffects, start: 0.96, opacity: 0, easing: emphasizedAccel }}
    >
      {#each items as item (item.label)}
        {@const itemColor = item.tone === 'danger' ? 'var(--color-error)' : 'var(--color-on-surface)'}
        {#if 'href' in item}
          <a
            role="menuitem"
            class="btn btn-text w-full !justify-start"
            style={`color: ${itemColor}`}
            href={item.href}
            target={item.target}
            rel={item.rel}
            aria-disabled={item.disabled ? 'true' : undefined}
            onclick={() => {
              close(false);
              item.onclick?.();
            }}
          >
            {#if item.icon}
              <item.icon size={16} aria-hidden="true" />
            {/if}
            <span class="truncate">{item.label}</span>
          </a>
        {:else}
          <button
            role="menuitem"
            type="button"
            class="btn btn-text w-full !justify-start"
            style={`color: ${itemColor}`}
            disabled={item.disabled}
            onclick={() => {
              close(false);
              item.onclick();
            }}
          >
            {#if item.icon}
              <item.icon size={16} aria-hidden="true" />
            {/if}
            <span class="truncate">{item.label}</span>
          </button>
        {/if}
      {/each}
    </div>
  {/if}
</div>
