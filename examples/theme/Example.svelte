<script lang="ts">
  import { ThemePicker, ThemeToggle, createTheme } from '$lib/index';

  // Both controls take the store as a prop rather than importing a singleton:
  // the localStorage key belongs to the app, not to the library.
  let { theme = createTheme({ key: 'ui_demo_theme' }) } = $props();
</script>

<div class="flex items-center gap-4">
  <ThemeToggle {theme} />
  <span class="type-body-sm">preference: {theme.preference} → resolved: {theme.resolved}</span>
</div>

<div class="mt-3">
  <ThemePicker {theme} />
</div>
