<script lang="ts" module>
  import banyan from '../landscapes/banyan.svg';
  import canopy from '../landscapes/canopy.svg';
  import cacao from '../landscapes/cacao.svg';
  import bromeliad from '../landscapes/bromeliad.svg';
  import liana from '../landscapes/liana.svg';

  const icons = { canopy, cacao, bromeliad, liana, banyan };
  export type LandscapeVariant = keyof typeof icons;
</script>

<script lang="ts">
  interface Props {
    variant?: LandscapeVariant;
    size?: number;
    /** Leave empty beside the app name or inside an already labelled link. */
    alt?: string;
  }

  let { variant = 'canopy', size = 32, alt = '' }: Props = $props();
</script>

<img
  src={icons[variant]}
  {alt}
  width={size}
  height={size}
  class="block shrink-0 rounded-full"
/>
