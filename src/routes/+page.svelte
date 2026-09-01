<script lang="ts">
  import { M3Modal, M3Drawer, M3Input, M3Select, PageHeader, ScrollToTop, SegmentedToggle, Toast, toasts, SiteHeader, BottomNav } from '$lib/index';
  import { LayoutDashboard, Wallet, Users } from 'lucide-svelte';

  let dark = $state(false);
  let modalOpen = $state(false);
  let drawerOpen = $state(false);
  let text = $state('');
  let choice = $state('a');
  let view = $state('one');

  const demoItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/money', label: 'Money', icon: Wallet, badge: 3 },
    { href: '/team', label: 'Team', icon: Users }
  ];

  $effect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  });
</script>

<SiteHeader items={demoItems} pathname="/money">
  {#snippet brand()}<span class="t-display text-xl">2064</span>{/snippet}
  {#snippet actions()}<button class="icon-btn">A</button>{/snippet}
</SiteHeader>
<BottomNav items={demoItems} pathname="/money" />

<div class="mx-auto max-w-4xl space-y-8 p-6">
  <header class="flex items-center justify-between">
    <h1 class="t-display text-3xl">@frc2064/ui</h1>
    <button type="button" class="btn btn-outlined" onclick={() => (dark = !dark)}>
      {dark ? 'Light' : 'Dark'}
    </button>
  </header>

  <section class="space-y-2">
    <p class="t-eyebrow">Type</p>
    <p class="type-display">Display</p>
    <p class="type-headline">Headline</p>
    <p class="type-title">Title</p>
    <p class="type-body">Body</p>
    <p class="type-label">Label</p>
    <p class="type-num">1,234.56</p>
  </section>

  <section class="space-y-2">
    <p class="t-eyebrow">Buttons</p>
    <div class="flex flex-wrap gap-2">
      <button class="btn btn-filled">Filled</button>
      <button class="btn btn-tonal">Tonal</button>
      <button class="btn btn-outlined">Outlined</button>
      <button class="btn btn-text">Text</button>
      <button class="btn btn-danger">Danger</button>
      <button class="btn btn-filled" disabled>Disabled</button>
    </div>
  </section>

  <section class="space-y-2">
    <p class="t-eyebrow">Chips</p>
    <div class="flex flex-wrap gap-2">
      <span class="chip">Neutral</span>
      <span class="chip chip-primary">Primary</span>
      <span class="chip chip-secondary">Secondary</span>
      <span class="chip chip-tertiary">Tertiary</span>
      <span class="chip chip-success">Success</span>
      <span class="chip chip-error">Error</span>
    </div>
  </section>

  <section class="space-y-2">
    <p class="t-eyebrow">Surfaces</p>
    <div class="grid gap-3 sm:grid-cols-3">
      <div class="card p-4">card</div>
      <div class="card card-elevated p-4">card-elevated</div>
      <div class="card card-outlined p-4">card-outlined</div>
    </div>
    <div class="stat-tile">
      <p class="stat-label">Stat tile</p>
      <p class="stat-value type-num">$12,345</p>
      <p class="stat-note">note</p>
    </div>
    <div class="panel p-4"><p class="panel-title">Panel</p></div>
  </section>

  <section class="space-y-2">
    <p class="t-eyebrow">Segmented</p>
    <SegmentedToggle
      options={[
        { value: 'one', label: 'One' },
        { value: 'two', label: 'Two' },
        { value: 'three', label: 'Three, a longer one' }
      ]}
      bind:value={view}
      ariaLabel="Demo view"
    />
  </section>

  <section class="space-y-2">
    <p class="t-eyebrow">Primitives</p>
    <PageHeader title="Page header" stat="with a stat line" />
    <div class="grid gap-4 sm:grid-cols-2">
      <M3Input label="Input" bind:value={text} helper="helper text" />
      <M3Select label="Select" bind:value={choice}
        options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} />
    </div>
    <div class="flex gap-2">
      <button class="btn btn-filled" onclick={() => (modalOpen = true)}>Modal</button>
      <button class="btn btn-tonal" onclick={() => (drawerOpen = true)}>Drawer</button>
    </div>
  </section>

  <div style="height: 120vh"></div>

  <M3Modal bind:open={modalOpen} title="Modal" description="scales in, fades out"
    onclose={() => (modalOpen = false)}>
    <p class="type-body">Body.</p>
  </M3Modal>

  <M3Drawer bind:open={drawerOpen} title="Drawer" onclose={() => (drawerOpen = false)}>
    <p class="type-body">Body.</p>
    {#snippet footer()}
      <button class="btn btn-text" onclick={() => (drawerOpen = false)}>Close</button>
    {/snippet}
  </M3Drawer>

  <section class="space-y-2">
    <p class="t-eyebrow">Toasts</p>
    <div class="flex gap-2">
      <button class="btn btn-filled" onclick={() => toasts.show('Saved')}>Success</button>
      <button class="btn btn-tonal" onclick={() => toasts.show('Heads up', 'info')}>Info</button>
      <button class="btn btn-danger" onclick={() => toasts.show('That failed', 'error')}>Error</button>
    </div>
  </section>

  <ScrollToTop />
</div>

<Toast />
