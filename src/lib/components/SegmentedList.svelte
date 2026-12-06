<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    ariaLabel?: string;
    footerAction?: Snippet;
    class?: string;
    children?: Snippet;
  }

  let { ariaLabel, footerAction, class: className = '', children }: Props = $props();
</script>

{#if footerAction}
  <div class={className}>
    <div class="seg-list" role="list" aria-label={ariaLabel}>
      {@render children?.()}
    </div>
    <div class="mt-2.5">
      {@render footerAction()}
    </div>
  </div>
{:else}
  <div class={`seg-list ${className}`.trim()} role="list" aria-label={ariaLabel}>
    {@render children?.()}
  </div>
{/if}
