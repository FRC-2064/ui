<script lang="ts">
  import { PageHeader } from '$lib/index';
  import { Plus, RefreshCw } from 'lucide-svelte';
</script>

<PageHeader
  title="Expenses"
  stat="$12,345 across 84 requests this season"
>
  {#snippet actions()}
    <button type="button" class="btn btn-tonal">
      <RefreshCw size={16} />
      <span>Sync bank</span>
    </button>
    <button type="button" class="btn btn-filled">
      <Plus size={18} />
      <span>New expense</span>
    </button>
  {/snippet}
</PageHeader>
