<script lang="ts">
  import type { LandscapeVariant } from './LandscapeMark.svelte';

  import Canopy from '../landscapes/Canopy.svelte';
  import Cacao from '../landscapes/Cacao.svelte';
  import Bromeliad from '../landscapes/Bromeliad.svelte';
  import Liana from '../landscapes/Liana.svelte';
  import Banyan from '../landscapes/Banyan.svelte';

  import Kapok from '../landscapes/Kapok.svelte';
  import Monstera from '../landscapes/Monstera.svelte';
  import Rhizome from '../landscapes/Rhizome.svelte';
  import Heliconia from '../landscapes/Heliconia.svelte';

  const scenes = { canopy: Canopy, cacao: Cacao, bromeliad: Bromeliad, liana: Liana, banyan: Banyan, kapok: Kapok, rhizome: Rhizome, monstera: Monstera, heliconia: Heliconia };

  /** Decorative artwork for a positioned, clipped container. */
  let { variant = 'canopy', class: className = '' }: {
    variant?: LandscapeVariant;
    class?: string;
  } = $props();

  const Artwork = $derived(scenes[variant]);
  const id = $props.id();
</script>

<svg
  aria-hidden="true"
  class={`landscape ${className}`}
  data-landscape={variant}
  viewBox="0 0 720 220"
  preserveAspectRatio="xMaxYMax slice"
>
  <defs>
    <linearGradient id={`${id}-sky`} x2="1" y2="0">
      <stop stop-color="var(--color-landscape-base)" />
      <stop offset="1" stop-color="var(--color-landscape-sky)" />
    </linearGradient>
  </defs>
  <path fill={`url(#${id}-sky)`} d="M0 0H720V220H0Z" />
  <g class="sun">
    <circle cx="486" cy="88" r="53" fill="var(--color-landscape-sun)" opacity=".22" />
    <circle cx="486" cy="88" r="39" fill="var(--color-landscape-sun)" />
  </g>
  <Artwork />
</svg>

<style>
  .landscape {
    position: absolute;
    inset: 0 0 0 auto;
    height: 100%;
    width: auto;
    max-width: 64%;
    pointer-events: none;
    mask-image: linear-gradient(to right, transparent, currentColor 36%);
  }
  @container (max-width: 640px) {
    .landscape {
      width: 56%;
      mask-image: linear-gradient(to right, transparent, transparent 20%, currentColor 80%);
    }
    .landscape .sun {
      transform: translate(89px, -20px);
    }
  }
  @container (max-width: 340px) {
    .landscape .sun {
      transform: translate(125px, -29px);
    }
  }
</style>
