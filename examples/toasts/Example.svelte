<script lang="ts">
  import { Toast, toasts } from '$lib/index';
</script>

<!-- Mount <Toast /> once near the app root, not per call site. -->
<Toast />

<div class="flex flex-wrap gap-2">
  <button class="btn btn-filled" onclick={() => toasts.show('Saved')}>Success</button>
  <button class="btn btn-tonal" onclick={() => toasts.show('Heads up', 'info')}>Info</button>
  <button class="btn btn-danger" onclick={() => toasts.show('That failed', 'error')}>Error</button>
</div>

<!--
  show(text, type) takes 'success' (the default), 'info' or 'error', and
  clears itself after four seconds; toasts.dismiss() clears it early. One is
  visible at a time -- a second show() replaces the first rather than
  stacking, so a retry does not pile up.
-->
