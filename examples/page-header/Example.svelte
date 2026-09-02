<script lang="ts">
  import { PageHeader } from '$lib/index';
</script>

<PageHeader
  title="Expenses"
  stat="$12,345 this season"
  description="Everything the team has bought, and who is still owed."
>
  {#snippet actions()}
    <button class="btn btn-filled">New expense</button>
  {/snippet}
</PageHeader>
