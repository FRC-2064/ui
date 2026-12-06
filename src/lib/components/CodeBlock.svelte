<script lang="ts">
  import { Check, Copy } from 'lucide-svelte';

  /**
   * Recessed monospace code block using `.code-block` with an optional tonal
   * top header bar and one-click clipboard copy with timed confirmation.
   */
  interface Props {
    code: string;
    label?: string;
    copyable?: boolean;
    maxHeight?: string;
    class?: string;
  }

  let {
    code,
    label,
    copyable = true,
    maxHeight,
    class: className = ''
  }: Props = $props();

  let copied = $state(false);
  let resetTimer: ReturnType<typeof setTimeout> | undefined;

  async function copyCode() {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else if (typeof document !== 'undefined') {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      copied = true;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copied = false;
      }, 1600);
    } catch {
      // Clipboard API may be blocked in restricted contexts.
    }
  }

  $effect(() => {
    return () => clearTimeout(resetTimer);
  });

  const preStyle = $derived(maxHeight ? `max-height: ${maxHeight}; overflow-y: auto;` : undefined);
</script>

{#if label}
  <div
    class={`overflow-hidden ${className}`}
    style="border-radius: var(--shape-l); background: var(--color-surface-container-lowest);"
  >
    <div
      class="flex items-center justify-between gap-2 px-4 py-2"
      style="background: color-mix(in srgb, var(--color-on-surface) 5%, transparent);"
    >
      <span
        class="type-label-sm type-mono min-w-0 truncate"
        style="color: var(--color-on-surface-variant)"
      >
        {label}
      </span>

      {#if copyable}
        <button
          type="button"
          onclick={copyCode}
          class="btn btn-text btn-sm -mr-2 shrink-0"
          style={copied ? 'color: var(--color-success)' : 'color: var(--color-on-surface-variant)'}
          aria-label={copied ? 'Copied' : 'Copy code'}
          title={copied ? 'Copied' : 'Copy code'}
        >
          {#if copied}
            <Check size={14} aria-hidden="true" />
            <span>Copied</span>
          {:else}
            <Copy size={14} aria-hidden="true" />
            <span>Copy</span>
          {/if}
        </button>
      {/if}
    </div>

    <pre class="code-block m-0 rounded-none" style={preStyle}><code>{code}</code></pre>
  </div>
{:else}
  <div class={`relative ${className}`}>
    <pre class={`code-block m-0 ${copyable ? 'pr-12' : ''}`} style={preStyle}><code>{code}</code></pre>

    {#if copyable}
      <button
        type="button"
        onclick={copyCode}
        class="icon-btn icon-btn-sm absolute top-2 right-2"
        style={copied ? 'color: var(--color-success)' : undefined}
        aria-label={copied ? 'Copied' : 'Copy code'}
        title={copied ? 'Copied' : 'Copy code'}
      >
        {#if copied}
          <Check size={15} aria-hidden="true" />
        {:else}
          <Copy size={15} aria-hidden="true" />
        {/if}
      </button>
    {/if}
  </div>
{/if}

<span class="sr-only" aria-live="polite">{copied ? 'Copied to clipboard' : ''}</span>
