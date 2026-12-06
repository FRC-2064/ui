<script lang="ts">
  import { flip } from 'svelte/animate';
  import { fly, scale } from 'svelte/transition';
  import { SegmentedList, SegmentedRow, StatusPill } from '$lib/index';
  import { listItem } from '$lib/motion';

  let rows = $state([
    { id: 1, name: 'Drivetrain gearbox', vendor: 'WCP', cost: '$412.00', status: 'Cleared', tone: 'success' as const },
    { id: 2, name: 'Polycarbonate sheet', vendor: 'McMaster-Carr', cost: '$88.50', status: 'Pending', tone: 'warning' as const },
    { id: 3, name: 'Limelight 3G mount', vendor: 'REV Robotics', cost: '$34.20', status: 'Approved', tone: 'primary' as const },
    { id: 4, name: 'Battery charger bank', vendor: 'AndyMark', cost: '$219.99', status: 'Cleared', tone: 'success' as const }
  ]);

  const shuffle = () => (rows = [...rows].sort(() => Math.random() - 0.5));
  const drop = () => (rows = rows.slice(0, -1));
</script>

<div class="mb-3 flex gap-2">
  <button type="button" class="btn btn-tonal btn-sm" onclick={shuffle}>Shuffle</button>
  <button type="button" class="btn btn-text btn-sm" onclick={drop} disabled={rows.length === 0}>Remove</button>
</div>

<SegmentedList ariaLabel="Animated expense rows">
  {#each rows as row (row.id)}
    <div animate:flip={listItem.flip} in:fly={listItem.in} out:scale={listItem.out}>
      <SegmentedRow title={row.name} subtitle={row.vendor}>
        {#snippet trailing()}
          <div class="flex items-center gap-2.5">
            <StatusPill tone={row.tone} size="sm">{row.status}</StatusPill>
            <span class="type-title type-num">{row.cost}</span>
          </div>
        {/snippet}
      </SegmentedRow>
    </div>
  {/each}
</SegmentedList>
