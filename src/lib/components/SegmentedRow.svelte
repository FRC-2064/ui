<script lang="ts">
  import type { Snippet } from 'svelte';
  import { ChevronDown } from 'lucide-svelte';
  import { slide } from 'svelte/transition';
  import { dur, emphasizedDecel, emphasizedAccel } from '../motion';

  interface Props {
    title?: string;
    meta?: string;
    subtitle?: string;
    interactive?: boolean;
    selected?: boolean;
    expandable?: boolean;
    expanded?: boolean;
    onclick?: () => void;
    href?: string;
    leading?: Snippet;
    trailing?: Snippet;
    detail?: Snippet;
    children?: Snippet;
    showChevron?: boolean;
    listItem?: boolean;
    class?: string;
  }

  let {
    title,
    meta,
    subtitle,
    interactive = false,
    selected = false,
    expandable = false,
    expanded = $bindable(false),
    onclick,
    href,
    leading,
    trailing,
    detail,
    children,
    showChevron,
    listItem = true,
    class: className = ''
  }: Props = $props();

  const INTERACTIVE_DESCENDANT_SELECTOR =
    'a, button, input, select, textarea, label, summary, [role="button"], [role="link"], [role="checkbox"], [role="switch"], [contenteditable="true"], [data-row-ignore]';

  const isLink = $derived(Boolean(href && !expandable));
  const isInteractive = $derived(interactive || expandable || Boolean(onclick) || isLink);
  const displayChevron = $derived(showChevron ?? (expandable && !children));
  const mutedStyle = $derived(
    selected ? 'color: inherit; opacity: 0.8' : 'color: var(--color-on-surface-variant)'
  );
  const rowClasses = $derived(
    `seg-row px-4 py-3.5 sm:px-5 ${isLink ? 'block no-underline' : ''} ${className}`.trim()
  );

  function isFromInteractiveDescendant(e: Event, root: HTMLElement): boolean {
    const target = e.target;
    if (!(target instanceof Element) || target === root) return false;
    const match = target.closest(INTERACTIVE_DESCENDANT_SELECTOR);
    return match !== null && match !== root && root.contains(match);
  }

  function activate() {
    if (expandable) {
      expanded = !expanded;
    }
    onclick?.();
  }

  function handleClick(e: MouseEvent & { currentTarget: HTMLElement }) {
    if (isFromInteractiveDescendant(e, e.currentTarget)) return;
    activate();
  }

  function handleLinkClick(e: MouseEvent & { currentTarget: HTMLAnchorElement }) {
    if (isFromInteractiveDescendant(e, e.currentTarget)) {
      e.preventDefault();
      return;
    }
    onclick?.();
  }

  function handleKeydown(e: KeyboardEvent & { currentTarget: HTMLElement }) {
    if (isFromInteractiveDescendant(e, e.currentTarget)) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      activate();
    }
  }
</script>

{#snippet body()}
  <div class="flex items-center gap-3.5">
    {#if leading}
      <div class="shrink-0">
        {@render leading()}
      </div>
    {/if}

    <div class="min-w-0 flex-1">
      {#if meta}
        <p class="type-body-sm truncate" style={mutedStyle}>{meta}</p>
      {/if}
      {#if title}
        <p class="type-title truncate">{title}</p>
      {/if}
      {#if subtitle}
        <p class="type-body-sm mt-0.5 truncate" style={mutedStyle}>{subtitle}</p>
      {/if}
      {#if children}
        {@render children()}
      {/if}
    </div>

    {#if trailing || displayChevron}
      <div class="flex shrink-0 items-center gap-2">
        {#if trailing}
          {@render trailing()}
        {/if}
        {#if displayChevron}
          <ChevronDown
            size={18}
            aria-hidden="true"
            class={`seg-row-chevron shrink-0 ${expanded ? 'is-rotated' : ''}`}
            style={mutedStyle}
          />
        {/if}
      </div>
    {/if}
  </div>

  {#if expanded && detail}
    <div
      data-row-ignore
      class="card-recessed mt-3 p-4"
      in:slide={{ duration: dur.fastSpatial, easing: emphasizedDecel }}
      out:slide={{ duration: dur.fastEffects, easing: emphasizedAccel }}
    >
      {@render detail()}
    </div>
  {/if}
{/snippet}

{#if isLink}
  <a
    {href}
    class={rowClasses}
    class:is-interactive={isInteractive}
    class:is-selected={selected}
    class:is-expanded={expanded}
    onclick={handleLinkClick}
  >
    {@render body()}
  </a>
{:else if isInteractive}
  <div
    role="button"
    tabindex="0"
    aria-expanded={expandable ? expanded : undefined}
    class={rowClasses}
    class:is-interactive={isInteractive}
    class:is-selected={selected}
    class:is-expanded={expanded}
    onclick={handleClick}
    onkeydown={handleKeydown}
  >
    {@render body()}
  </div>
{:else}
  <div
    role={listItem ? 'listitem' : undefined}
    class={rowClasses}
    class:is-selected={selected}
    class:is-expanded={expanded}
  >
    {@render body()}
  </div>
{/if}

<style>
  :global(.seg-row-chevron) {
    transition: transform var(--dur-fast-spatial) var(--ease-fast-spatial);
  }
  :global(.seg-row-chevron.is-rotated) {
    transform: rotate(180deg);
  }
</style>
