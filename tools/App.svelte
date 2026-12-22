<script lang="ts">
  import {
    createTheme,
    EmptyState,
    FilterBar,
    PageHeader,
    SectionHeader,
    ThemeToggle,
    type FilterOption
  } from '$lib/index';
  import { ArrowUpRight, Bot, Cpu, Globe, Search } from 'lucide-svelte';
  import AppCard from './AppCard.svelte';
  import { TEAM_APPS, type TeamApp } from './apps';

  const theme = createTheme({ key: 'frc2064_tools_theme' });

  let filter = $state('all');
  let search = $state('');
  let scrollY = $state(0);

  const scrolled = $derived(scrollY > 8);

  const liveCount = TEAM_APPS.filter((a) => a.linkKind === 'live').length;
  const demoCount = TEAM_APPS.filter((a) => a.linkKind === 'demo').length;
  const webCount = TEAM_APPS.filter((a) => a.category === 'web').length;
  const fieldCount = TEAM_APPS.filter((a) => a.category === 'field').length;
  const botsCount = TEAM_APPS.filter((a) => a.category === 'bots').length;

  const filterOptions: FilterOption[] = [
    { value: 'all', label: 'All', count: TEAM_APPS.length },
    { value: 'web', label: 'Web apps', count: webCount, icon: Globe },
    { value: 'field', label: 'Pit & robot', count: fieldCount, icon: Cpu },
    { value: 'bots', label: 'Bots & UI', count: botsCount, icon: Bot }
  ];

  function matches(app: TeamApp, query: string): boolean {
    if (!query) return true;
    const haystack = [
      app.name,
      app.description,
      app.destinationLabel,
      app.runtimeTag ?? '',
      ...(app.keywords ?? [])
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  }

  const normalizedQuery = $derived(search.trim().toLowerCase());

  const filteredApps = $derived(
    TEAM_APPS.filter(
      (app) => (filter === 'all' || app.category === filter) && matches(app, normalizedQuery)
    )
  );

  const showGrouped = $derived(filter === 'all' && normalizedQuery === '');
  const webApps = $derived(filteredApps.filter((a) => a.category === 'web'));
  const fieldApps = $derived(filteredApps.filter((a) => a.category === 'field'));
  const botApps = $derived(filteredApps.filter((a) => a.category === 'bots'));
</script>

<svelte:window bind:scrollY />

<div
  class="min-h-screen"
  style="background: var(--color-surface); color: var(--color-on-surface);"
>
  <header class="site-header sticky top-0 z-30" class:is-scrolled={scrolled}>
    <div class="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
      <a href="/" class="flex items-center gap-2.5 no-underline" style="color: inherit;">
        <span class="brand-mark">2064</span>
        <div class="leading-tight">
          <span class="type-title block">Tools</span>
        </div>
      </a>

      <div class="flex items-center gap-1 sm:gap-2">
        <a
          href="https://2064.team"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-text btn-sm"
        >
          <span>2064.team</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <a
          href="https://docs.2064.team"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-text btn-sm hidden sm:inline-flex"
        >
          <span>Docs</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <a
          href="https://github.com/FRC-2064"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-text btn-sm hidden sm:inline-flex"
        >
          <span>GitHub</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <ThemeToggle {theme} />
      </div>
    </div>
  </header>

  <main class="mx-auto max-w-6xl space-y-8 px-4 py-6 pb-16 sm:px-6 sm:py-8">
    <PageHeader
      title="Team 2064 tools"
      stat={`${TEAM_APPS.length} apps · ${liveCount} live · ${demoCount} interactive demos`}
    />

    <FilterBar
      options={filterOptions}
      bind:value={filter}
      bind:search
      showSearch
      searchPlaceholder="Search apps…"
    />

    {#if filteredApps.length === 0}
      <EmptyState
        icon={Search}
        title="No matching tools"
        description={`Nothing matched "${search.trim()}". Try searching for scouting, finance, pit, or Discord.`}
      >
        {#snippet action()}
          <button
            type="button"
            class="btn btn-tonal"
            onclick={() => {
              filter = 'all';
              search = '';
            }}
          >
            Show all tools
          </button>
        {/snippet}
      </EmptyState>
    {:else if showGrouped}
      <section class="space-y-3" aria-labelledby="section-web">
        <div id="section-web">
          <SectionHeader
            title="Web apps"
            subtitle="Hosted on 2064.team — click any card to open the live app"
          />
        </div>
        <div class="grid gap-3 md:grid-cols-2">
          {#each webApps as app (app.id)}
            <AppCard {app} />
          {/each}
        </div>
      </section>

      <section class="space-y-3" aria-labelledby="section-field">
        <div id="section-field">
          <SectionHeader
            title="Pit & robot"
            subtitle="Local tools for the pit PC, driver station, and robot — interactive demos hosted on 2064.team"
          />
        </div>
        <div class="grid gap-3 md:grid-cols-2">
          {#each fieldApps as app (app.id)}
            <AppCard {app} />
          {/each}
        </div>
      </section>

      <section class="space-y-3" aria-labelledby="section-bots">
        <div id="section-bots">
          <SectionHeader
            title="Discord bots & design system"
            subtitle="Interactive demos of our self-hosted Discord bots and the live Heliconia showcase"
          />
        </div>
        <div class="grid gap-3 md:grid-cols-2">
          {#each botApps as app (app.id)}
            <AppCard {app} />
          {/each}
        </div>
      </section>
    {:else}
      <div class="grid gap-3 md:grid-cols-2">
        {#each filteredApps as app (app.id)}
          <AppCard {app} />
        {/each}
      </div>
    {/if}

    <footer
      class="flex flex-wrap items-center justify-between gap-3 pt-4"
      style="color: var(--color-on-surface-subtle);"
    >
      <p class="type-body-sm">FRC Team 2064 · The Panther Project</p>
      <div class="flex flex-wrap items-center gap-4">
        <a
          href="https://2064.team"
          target="_blank"
          rel="noopener noreferrer"
          class="type-label no-underline hover:underline"
          style="color: var(--color-on-surface-variant);"
        >
          2064.team
        </a>
        <a
          href="https://docs.2064.team"
          target="_blank"
          rel="noopener noreferrer"
          class="type-label no-underline hover:underline"
          style="color: var(--color-on-surface-variant);"
        >
          docs.2064.team
        </a>
        <a
          href="https://github.com/FRC-2064"
          target="_blank"
          rel="noopener noreferrer"
          class="type-label no-underline hover:underline"
          style="color: var(--color-on-surface-variant);"
        >
          github.com/FRC-2064
        </a>
      </div>
    </footer>
  </main>
</div>
