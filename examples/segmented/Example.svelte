<script lang="ts">
  import { SegmentedToggle, type SegmentedOption } from '$lib/index';

  let view = $state('open');

  const options: SegmentedOption[] = [
    { value: 'open', label: 'Open', badge: 3 },
    { value: 'closed', label: 'Closed' },
    { value: 'all', label: 'All of them' }
  ];
</script>

<SegmentedToggle {options} bind:value={view} ariaLabel="Expense view" />

<p class="type-body-sm mt-2">Showing: {view}</p>

<!--
  Options also take an `icon` (any lucide component). Pass
  class="segmented-full" to stretch the strip to its container, and use
  `onchange` instead of bind: when the value lives behind a setter.
-->
