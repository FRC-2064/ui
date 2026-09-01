<script lang="ts">
  import { Sun, Moon } from 'lucide-svelte';
  import type { ThemeStore } from '../theme.svelte';

  let { theme }: { theme: ThemeStore } = $props();
</script>

<button
  type="button"
  onclick={() => theme.toggle()}
  class="icon-btn"
  title={theme.resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
>
  {#if theme.resolved === 'dark'}
    <Sun size={20} />
  {:else}
    <Moon size={20} />
  {/if}
</button>
