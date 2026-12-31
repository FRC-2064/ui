<script lang="ts">
  import { MetricTile, StatusPill, StatusText, Switch } from '$lib/index';

  let offline = $state(false);
</script>

<div class="space-y-4">
  <Switch label="Simulate a bank outage" size="sm" bind:checked={offline} />

  <div class="grid gap-3 sm:grid-cols-3" aria-live="polite">
    <MetricTile
      label="Total on hand"
      value={offline ? '$6,410' : '$21,230'}
      note={offline ? 'Bank excluded' : 'Across 2 accounts'}
      status={offline ? 'Partial total' : 'All accounts'}
      statusTone={offline ? 'warning' : 'primary'}
    />
    <MetricTile
      label="Hack Club Bank"
      value={offline ? null : '$14,820'}
      note={offline ? undefined : 'Updated 2 min ago'}
      status={offline ? 'Sync failed' : 'Live synced'}
      statusTone={offline ? 'error' : 'success'}
    />
    <MetricTile label="Region 15 account" value="$6,410" note="Verified Nov 28" />
  </div>

  <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
    <span class="type-label">Expense list</span>
    <StatusText label="Cleared" tone="success" fallback="Nov 24" />
    <StatusText label="Missing receipt" tone="warning" fallback="Nov 26" />
  </div>
  <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
    <span class="type-label">Reconciliation</span>
    <StatusText label="Cleared" tone="success" mode="inline" />
    <StatusText label="Rejected" tone="error" mode="inline" />
  </div>
  <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
    <span class="type-label">Payment details</span>
    <StatusPill tone="error" size="sm">Transfer blocked</StatusPill>
  </div>
</div>
