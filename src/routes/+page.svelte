<script lang="ts">
  import type { Component } from 'svelte';
  import { Banner, createTheme, LandscapeBand, ThemePicker, WavyDivider } from '$lib/index';
  import heliconiaIcon from '$lib/landscapes/heliconia.svg';
  import index from '../../examples/index.json';

  const modules = import.meta.glob('../../examples/*/Example.svelte', {
    eager: true
  }) as Record<string, { default: Component<Record<string, unknown>> }>;

  const byName: Record<string, Component<Record<string, unknown>>> = Object.fromEntries(
    Object.entries(modules).map(([path, mod]) => [path.split('/').at(-2)!, mod.default])
  );

  const theme = createTheme({ key: 'ui_demo_theme' });
  const propsFor = (needsTheme?: boolean) => (needsTheme ? { theme } : {});

  const pageLevel = index.examples.filter((e) => e.pageLevel);
  const inline = index.examples.filter((e) => !e.pageLevel);
</script>

<svelte:head>
  <link rel="icon" type="image/svg+xml" href={heliconiaIcon} />
</svelte:head>

<div class="app-shell">
  {#each pageLevel as example (example.name)}
    {@const Example = byName[example.name]}
    {#if Example}
      <Example {...propsFor(example.needsTheme)} />
    {/if}
  {/each}

  <main class="mx-auto max-w-5xl space-y-12 px-4 py-8 pb-28 sm:px-6">
    <header class="space-y-4">
      <LandscapeBand
        variant="heliconia"
        title="Heliconia"
        description="Team 2064's Svelte 5 component library (@frc2064/ui). Every component and composite reference page in examples/, rendered directly from source in Google Sans Flex."
      >
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="brand-mark">2064</span>
          <span class="chip chip-on-canvas chip-sm type-num">v1.4 · Google Health M3 Expressive</span>
        </div>
      </LandscapeBand>
      <div class="flex justify-end">
        <div class="w-full sm:w-64">
          <ThemePicker {theme} />
        </div>
      </div>
    </header>

    <nav class="flex flex-wrap gap-1.5" aria-label="Jump to section">
      {#each inline as example (example.name)}
        <a href={`#${example.name}`} class="filter-chip no-underline">
          {example.title}
        </a>
      {/each}
    </nav>

    {#each inline as example, i (example.name)}
      {@const Example = byName[example.name]}
      {#if Example}
        {#if i === 2}
          <WavyDivider label="Component primitives" />
        {/if}
        <section id={example.name} class="scroll-mt-20 space-y-3">
          <div>
            <h2 class="type-headline">{example.title}</h2>
            <p class="type-body-sm mt-0.5" style="color: var(--color-on-surface-variant)">
              {example.blurb}
            </p>
          </div>
          {#if example.name === 'landscapes'}
            <Banner tone="info" title="Jungle flora naming convention">
              Always name Team 2064 software projects after tropical plants or jungle flora (such as Heliconia, Canopy, Cacao, Bromeliad, Kapok, Monstera, Rhizome, Liana, and Banyan) and pair each project with its namesake botanical banner and circular mark.
            </Banner>
          {/if}
          <!-- data-shot is what scripts/capture-examples.mjs photographs. -->
          <div data-shot={example.name} class="py-2">
            <Example {...propsFor(example.needsTheme)} />
          </div>
        </section>
      {/if}
    {/each}
  </main>
</div>
