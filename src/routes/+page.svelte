<script lang="ts">
  import type { Component } from 'svelte';
  import { createTheme } from '$lib/index';
  import index from '../../examples/index.json';

  // The demo IS the examples -- every folder under examples/ is rendered
  // here, so an example that stops compiling stops the dev server, and the
  // preview images in examples/README.md are screenshots of this page.
  const modules = import.meta.glob('../../examples/*/Example.svelte', {
    eager: true
  }) as Record<string, { default: Component<Record<string, unknown>> }>;

  const byName: Record<string, Component<Record<string, unknown>>> = Object.fromEntries(
    Object.entries(modules).map(([path, mod]) => [path.split('/').at(-2)!, mod.default])
  );

  // One store for the whole page. The theme and shell examples default to
  // making their own, which is right when you copy them into an app, but two
  // independent stores here would leave their two toggles disagreeing.
  const theme = createTheme({ key: 'ui_demo_theme' });

  const propsFor = (needsTheme?: boolean) => (needsTheme ? { theme } : {});

  const pageLevel = index.examples.filter((e) => e.pageLevel);
  const inline = index.examples.filter((e) => !e.pageLevel);
</script>

<!-- Fixed and sticky things: the shell, the back-to-top button. -->
{#each pageLevel as example (example.name)}
  {@const Example = byName[example.name]}
  <Example {...propsFor(example.needsTheme)} />
{/each}

<div class="mx-auto max-w-4xl space-y-10 p-6 pb-28">
  <header>
    <h1 class="t-display text-3xl">@frc2064/ui</h1>
    <p class="type-body-sm">Every example in <code>examples/</code>, rendered from source.</p>
  </header>

  {#each inline as example (example.name)}
    {@const Example = byName[example.name]}
    <section>
      <p class="t-eyebrow">{example.title}</p>
      <p class="type-body-sm mb-3">{example.blurb}</p>
      <!-- data-shot is what scripts/capture-examples.mjs photographs. -->
      <div data-shot={example.name} class="p-4">
        <Example {...propsFor(example.needsTheme)} />
      </div>
    </section>
  {/each}
</div>
