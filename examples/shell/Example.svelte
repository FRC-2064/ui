<script lang="ts">
  import { BottomNav, SiteHeader, ThemeToggle, createTheme, type NavItem } from '$lib/index';
  import { LayoutDashboard, Users, Wallet } from 'lucide-svelte';

  let { theme = createTheme({ key: 'ui_demo_theme' }) } = $props();

  // In a real app: page.url.pathname (SvelteKit) or Astro.url.pathname.
  // Neither component can read a router itself -- $app/state does not exist
  // inside an Astro island.
  const pathname = '/money';

  const items: NavItem[] = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/money', label: 'Money', icon: Wallet, badge: 3 },
    { href: '/team', label: 'Team', icon: Users }
  ];
</script>

<SiteHeader {items} {pathname}>
  {#snippet brand()}<span class="t-display text-xl">2064</span>{/snippet}
  {#snippet actions()}<ThemeToggle {theme} />{/snippet}
</SiteHeader>

<BottomNav {items} {pathname} />

<!--
  SiteHeader is the desktop strip; BottomNav replaces it below `md`, where
  the segmented nav would need ~770px and would scroll with no affordance.
  `badge` is a resolved count, not a key -- what it counts is the app's
  business. Both normalise trailing slashes before comparing, so the same
  nav lights up under either router.
-->
