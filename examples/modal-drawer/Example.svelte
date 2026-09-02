<script lang="ts">
  import { M3Modal, M3Drawer } from '$lib/index';

  let modalOpen = $state(false);
  let drawerOpen = $state(false);
</script>

<div class="flex flex-wrap gap-2">
  <button class="btn btn-filled" onclick={() => (modalOpen = true)}>Modal</button>
  <button class="btn btn-tonal" onclick={() => (drawerOpen = true)}>Drawer</button>
</div>

<M3Modal
  bind:open={modalOpen}
  title="Edit expense"
  description="Changes are logged to the audit trail."
  maxWidth="lg"
  onclose={() => (modalOpen = false)}
>
  <p class="type-body">Body.</p>
</M3Modal>

<M3Drawer bind:open={drawerOpen} title="Filters" onclose={() => (drawerOpen = false)}>
  <p class="type-body">Body.</p>
  {#snippet footer()}
    <button class="btn btn-text" onclick={() => (drawerOpen = false)}>Close</button>
  {/snippet}
</M3Drawer>

<!--
  maxWidth is sm | md | lg | xl | 2xl and defaults to lg. Both take `onclose`
  because they also close on Escape and on a backdrop click, and the parent
  has to hear about it.
-->
