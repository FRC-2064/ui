<script lang="ts">
  interface Props {
    label?: string;
    placeholder?: string;
    value?: string;
    rows?: number;
    required?: boolean;
    disabled?: boolean;
    mono?: boolean;
    helper?: string;
    error?: string;
    id?: string;
    name?: string;
    class?: string;
    oninput?: (e: Event & { currentTarget: HTMLTextAreaElement }) => void;
  }

  let {
    label,
    placeholder = '',
    value = $bindable(''),
    rows = 3,
    required = false,
    disabled = false,
    mono = false,
    helper,
    error,
    id,
    name,
    class: className = '',
    oninput
  }: Props = $props();

  const generatedId = $derived(
    id || (label ? `txt_${label.toLowerCase().replace(/[^a-z0-9]/g, '_')}` : undefined)
  );
</script>

<div class={`field ${className}`}>
  {#if label}
    <label for={generatedId} class="field-label">
      {label}
      {#if required}<span style="color: var(--color-error)"> *</span>{/if}
    </label>
  {/if}
  <textarea
    id={generatedId}
    {name}
    {rows}
    {placeholder}
    {required}
    {disabled}
    bind:value
    {oninput}
    aria-invalid={error ? 'true' : undefined}
    class={`textarea-input ${mono ? 'type-mono text-xs' : ''} ${error ? 'input-invalid' : ''}`}
  ></textarea>
  {#if error}
    <p class="field-error">{error}</p>
  {:else if helper}
    <p class="field-helper">{helper}</p>
  {/if}
</div>
