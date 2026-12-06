<script lang="ts">
  import { Pencil, Plus, Play, History } from 'lucide-svelte';
</script>

<div class="flex flex-wrap items-center gap-2">
  <button type="button" class="btn btn-filled">
    <Plus size={18} />
    <span>Filled CTA</span>
  </button>
  <button type="button" class="btn btn-tonal">
    <Play size={16} />
    <span>Tonal hero</span>
  </button>
  <button type="button" class="btn btn-surface">Surface pill</button>
  <button type="button" class="btn btn-secondary">Secondary</button>
  <button type="button" class="btn btn-text">Text link</button>
  <button type="button" class="btn btn-danger">Danger</button>
  <button type="button" class="btn btn-subtle">
    <History size={16} />
    <span>Subtle utility</span>
  </button>
  <button type="button" class="btn btn-filled" disabled>Disabled</button>
</div>

<div class="mt-3 flex flex-wrap items-center gap-2">
  <button type="button" class="btn btn-tonal btn-sm">Small</button>
  <button type="button" class="btn btn-filled btn-lg">Large</button>

  <!-- Icon-only buttons always carry title + aria-label. -->
  <button type="button" class="icon-btn" title="Edit" aria-label="Edit">
    <Pencil size={18} />
  </button>
  <button type="button" class="icon-btn icon-btn-tonal" title="Edit" aria-label="Edit">
    <Pencil size={18} />
  </button>
  <button type="button" class="icon-btn icon-btn-filled" title="Edit" aria-label="Edit">
    <Pencil size={18} />
  </button>
  <button type="button" class="icon-btn icon-btn-sm" title="Edit" aria-label="Edit">
    <Pencil size={16} />
  </button>
</div>
