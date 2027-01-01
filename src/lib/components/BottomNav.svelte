<script lang="ts">
  import { isActive, type NavItem } from '../nav';

  /**
   * Material 3 navigation bar for narrow screens. The wide layout's segmented
   * strip needs ~770px and scrolls horizontally with no affordance, so on a
   * phone you cannot tell the remaining tabs exist.
   */
  interface Props {
    items: NavItem[];
    pathname: string;
  }

  let { items, pathname }: Props = $props();

  const visibleItems = $derived(items.filter((item) => !item.hideOnMobile));
</script>

<nav class="bottom-nav md:hidden" aria-label="Views">
  {#each visibleItems as item (item.href)}
    {@const active = isActive(pathname, item.href)}
    {@const displayLabel = item.mobileLabel ?? item.label}
    <a
      href={item.href}
      class="bottom-nav-item"
      aria-current={active ? 'page' : undefined}
      aria-label={item.badge ? `${item.label} (${item.badge})` : item.mobileLabel ? item.label : undefined}
    >
      <span class="bottom-nav-indicator" class:is-active={active}>
        {#if item.icon}
          <item.icon size={20} />
        {/if}
        {#if item.badge}
          <span class="bottom-nav-badge type-num">{item.badge}</span>
        {/if}
      </span>
      <span class="bottom-nav-label">{displayLabel}</span>
    </a>
  {/each}
</nav>
