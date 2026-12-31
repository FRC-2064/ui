<script lang="ts">
  import { M3Modal, M3Drawer } from '$lib/index';

  let modalOpen = $state(false);
  let drawerOpen = $state(false);
  let sheetOpen = $state(false);
</script>

<div class="flex flex-wrap gap-2">
  <button class="btn btn-filled" onclick={() => (modalOpen = true)}>Modal</button>
  <button class="btn btn-tonal" onclick={() => (drawerOpen = true)}>Drawer</button>
  <button class="btn btn-secondary" onclick={() => (sheetOpen = true)}>Bottom sheet</button>
</div>

<M3Modal
  bind:open={modalOpen}
  title="Edit expense"
  description="Changes are logged to the audit trail."
  hideDescriptionOnMobile
  maxWidth="lg"
  onclose={() => (modalOpen = false)}
>
  <p class="type-body">Body.</p>
  {#snippet footer()}
    <div class="form-actions w-full">
      <button type="button" class="btn btn-text" style="color: var(--color-error)" onclick={() => (modalOpen = false)}>
        Delete
      </button>
      <div class="form-actions-end">
        <button type="button" class="btn btn-text form-actions-cancel" onclick={() => (modalOpen = false)}>
          Cancel
        </button>
        <button type="button" class="btn btn-filled" onclick={() => (modalOpen = false)}>Save</button>
      </div>
    </div>
  {/snippet}
</M3Modal>

<M3Drawer bind:open={drawerOpen} title="Filters" mobileBottom onclose={() => (drawerOpen = false)}>
  <p class="type-body">Slides from the right on desktop and rises as a bottom sheet on phones.</p>
  {#snippet footer()}
    <button class="btn btn-text" onclick={() => (drawerOpen = false)}>Close</button>
  {/snippet}
</M3Drawer>

<M3Drawer bind:open={sheetOpen} title="Quick actions" side="bottom" onclose={() => (sheetOpen = false)}>
  <p class="type-body">Explicit bottom sheet with safe-area padding and contained scrolling.</p>
  {#snippet footer()}
    <button class="btn btn-filled" onclick={() => (sheetOpen = false)}>Done</button>
  {/snippet}
</M3Drawer>

<!--
  maxWidth is sm | md | lg | xl | 2xl and defaults to lg. Both take `onclose`
  because they also close on Escape and on a backdrop click, and the parent
  has to hear about it. Pass `mobileBottom` on M3Drawer to keep a right drawer
  on desktop while sliding up from the bottom on phones.
-->
