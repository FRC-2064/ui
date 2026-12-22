<script lang="ts">
  import type { Snippet } from 'svelte';
  import HeroBand, { type HeroTone } from './HeroBand.svelte';
  import LandscapeScene from './LandscapeScene.svelte';
  import type { LandscapeVariant } from './LandscapeMark.svelte';

  interface Props {
    title: string;
    description?: string;
    variant?: LandscapeVariant;
    class?: string;
    children?: Snippet;
  }

  let { title, description, variant = 'canopy', class: className = '', children }: Props = $props();

  const tones: Record<LandscapeVariant, HeroTone> = {
    canopy: 'blue',
    banyan: 'blue',
    cacao: 'neutral',
    bromeliad: 'violet',
    liana: 'teal',
    kapok: 'teal',
    monstera: 'teal',
    rhizome: 'neutral',
    heliconia: 'neutral'
  };
</script>

<HeroBand tone={tones[variant]} class={`@container rounded-[28px] ${className}`}>
  <LandscapeScene {variant} />
  <div class="relative space-y-4">
    <div class="copy">
      <h1 class="type-display text-balance">{title}</h1>
      {#if description}
        <p class="type-body type-num mt-1 text-on-surface-variant">{description}</p>
      {/if}
    </div>
    {@render children?.()}
  </div>
</HeroBand>

<style>
  .copy {
    max-width: 52%;
    overflow-wrap: anywhere;
  }
  @container (min-width: 640px) {
    h1 {
      font-size: 34px;
      line-height: 40px;
    }
  }
  @container (max-width: 640px) {
    .copy {
      max-width: 72%;
    }
  }
  @container (max-width: 340px) {
    h1 {
      font-size: 25px;
    }
  }
</style>
