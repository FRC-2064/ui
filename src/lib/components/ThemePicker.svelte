<script lang="ts">
  import { Monitor, Moon, Sun } from 'lucide-svelte';
  import SegmentedToggle, { type SegmentedOption } from './SegmentedToggle.svelte';
  import type { ThemePreference, ThemeStore } from '../theme.svelte';

  let { theme, class: className = 'segmented-full' }: { theme: ThemeStore; class?: string } =
    $props();

  const options: SegmentedOption[] = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor }
  ];
</script>

<!-- Reported through `onchange` rather than bound: writing `theme.preference`
     alone would leave localStorage and `<html data-theme>` stale, which is
     what `theme.set` is for. -->
<SegmentedToggle
  {options}
  value={theme.preference}
  onchange={(v) => theme.set(v as ThemePreference)}
  class={className}
  ariaLabel="Appearance"
/>
