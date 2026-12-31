<script lang="ts">
  import { BottomNav, LandscapeMark, SiteHeader, StatusPill, ThemeToggle, createTheme, type NavItem } from '$lib/index';
  import { LayoutDashboard, Users, Wallet, GitBranch } from 'lucide-svelte';

  let { theme = createTheme({ key: 'ui_demo_theme' }) } = $props();

  const pathname = '/money';

  const items: NavItem[] = [
    { href: '/dashboard', label: 'Dashboard', mobileLabel: 'Home', icon: LayoutDashboard },
    { href: '/money', label: 'Expenses', icon: Wallet, badge: 3 },
    { href: '/repos', label: 'Repos', icon: GitBranch },
    { href: '/team', label: 'Team', icon: Users }
  ];
</script>

<SiteHeader {items} {pathname}>
  {#snippet brand()}
    <a href="/" class="flex items-center gap-2.5 no-underline" style="color: var(--color-on-surface)">
      <LandscapeMark variant="heliconia" />
      <span class="brand-mark type-num">2064</span>
      <span class="type-title">Heliconia</span>
    </a>
  {/snippet}
  {#snippet actions()}
    <StatusPill tone="success" size="sm"><span class="type-num">v1.4</span></StatusPill>
    <ThemeToggle {theme} />
  {/snippet}
</SiteHeader>

<BottomNav {items} {pathname} />
