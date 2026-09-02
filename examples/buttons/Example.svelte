<script lang="ts">
  import { Pencil } from 'lucide-svelte';
</script>

<div class="flex flex-wrap items-center gap-2">
  <button class="btn btn-filled">Filled</button>
  <button class="btn btn-tonal">Tonal</button>
  <button class="btn btn-outlined">Outlined</button>
  <button class="btn btn-text">Text</button>
  <button class="btn btn-danger">Danger</button>
  <button class="btn btn-filled" disabled>Disabled</button>
</div>

<div class="mt-3 flex flex-wrap items-center gap-2">
  <button class="btn btn-filled btn-sm">Small</button>
  <button class="btn btn-filled btn-lg">Large</button>

  <!-- Icon-only. Always give it a title: there is no text to read. -->
  <button class="icon-btn" title="Edit"><Pencil size={18} /></button>
  <button class="icon-btn icon-btn-tonal" title="Edit"><Pencil size={18} /></button>
  <button class="icon-btn icon-btn-filled" title="Edit"><Pencil size={18} /></button>
  <button class="icon-btn icon-btn-sm" title="Edit"><Pencil size={16} /></button>
</div>
