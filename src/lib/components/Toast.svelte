<script lang="ts">
  import { CheckCircle2, Info, AlertCircle, X } from 'lucide-svelte';
  import { fly } from 'svelte/transition';
  import { dur, fastSpatial, emphasizedAccel } from '../motion';
  import { toasts } from '../toasts.svelte';
</script>

{#if toasts.current}
  {@const isError = toasts.current.type === 'error'}
  <div
    class="fixed right-4 bottom-4 z-50 left-4 sm:left-auto"
    role="status"
    aria-live="polite"
    in:fly={{ y: 32, duration: dur.fastSpatial, easing: fastSpatial }}
    out:fly={{ y: 16, duration: dur.fastEffects, easing: emphasizedAccel }}
  >
    <!-- M3 snackbar: inverse surface, so it reads as an overlay in both themes. -->
    <div
      class="type-body flex items-center gap-3 py-3 pr-2 pl-4"
      style={`border-radius: var(--shape-s); box-shadow: var(--elev-3); background: ${
        isError ? 'var(--color-error-container)' : 'var(--color-inverse-surface)'
      }; color: ${isError ? 'var(--color-on-error-container)' : 'var(--color-inverse-on-surface)'};`}
    >
      {#if toasts.current.type === 'success'}
        <CheckCircle2 size={18} class="shrink-0" />
      {:else if isError}
        <AlertCircle size={18} class="shrink-0" />
      {:else}
        <Info size={18} class="shrink-0" />
      {/if}
      <span class="flex-1">{toasts.current.text}</span>
      <button
        type="button"
        onclick={() => toasts.dismiss()}
        class="icon-btn icon-btn-sm shrink-0"
        title="Dismiss"
      >
        <X size={16} />
      </button>
    </div>
  </div>
{/if}
