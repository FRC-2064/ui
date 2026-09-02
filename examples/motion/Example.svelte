<script lang="ts">
  import { flip } from 'svelte/animate';
  import { fly, scale } from 'svelte/transition';
  import { listItem } from '$lib/motion';

  let rows = $state([
    { id: 1, name: 'Drivetrain gearbox', cost: '$412.00' },
    { id: 2, name: 'Polycarbonate sheet', cost: '$88.50' },
    { id: 3, name: 'Limelight mount', cost: '$34.20' },
    { id: 4, name: 'Battery charger', cost: '$219.99' }
  ]);

  const shuffle = () => (rows = [...rows].sort(() => Math.random() - 0.5));
  const drop = () => (rows = rows.slice(0, -1));
</script>

<div class="mb-3 flex gap-2">
  <button class="btn btn-tonal btn-sm" onclick={shuffle}>Shuffle</button>
  <button class="btn btn-text btn-sm" onclick={drop} disabled={rows.length === 0}>Remove</button>
</div>

<div class="space-y-2">
  {#each rows as row (row.id)}
    <div
      class="card flex items-center justify-between p-3"
      animate:flip={listItem.flip}
      in:fly={listItem.in}
      out:scale={listItem.out}
    >
      <span class="type-body">{row.name}</span>
      <span class="type-num">{row.cost}</span>
    </div>
  {/each}
</div>

<!--
  `listItem` is a ready-made { flip, in, out } bundle: cards scale and slide.
  `listRow` is its table equivalent -- rows only fade, because a <tr> cannot
  be transformed independently of its cells in every engine. Reordering is
  always the slowest of the three: it is the change the eye has to track.
-->
