<script lang="ts">
  import type { Snippet } from 'svelte';
  import '../lib/styles/app-demo.css';
  let { children }: { children: Snippet } = $props();
</script>

<div style="background: var(--color-surface); color: var(--color-on-surface); min-height: 100vh">
  {@render children()}
</div>
