<script lang="ts">
  let dark = $state(false);

  $effect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  });
</script>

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
</div>
