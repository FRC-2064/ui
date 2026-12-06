<script lang="ts">
  interface Props {
    label?: string;
    placeholder?: string;
    type?: 'text' | 'number' | 'email' | 'url' | 'date' | 'password' | 'search';
    value?: string | number;
    required?: boolean;
    disabled?: boolean;
    compact?: boolean;
    helper?: string;
    error?: string;
    id?: string;
    name?: string;
    min?: number | string;
    max?: number | string;
    step?: number | string;
    class?: string;
    inputClass?: string;
    oninput?: (e: Event & { currentTarget: HTMLInputElement }) => void;
  }

  let {
    label,
    placeholder = '',
    type = 'text',
    value = $bindable(''),
    required = false,
    disabled = false,
    compact = false,
    helper,
    error,
    id,
    name,
    min,
    max,
    step,
    class: className = '',
    inputClass = '',
    oninput
  }: Props = $props();

  const generatedId = $derived(
    id || (label ? `inp_${label.toLowerCase().replace(/[^a-z0-9]/g, '_')}` : undefined)
  );
</script>

<div class={`field ${className}`}>
  {#if label}
    <label for={generatedId} class="field-label">
      {label}
      {#if required}<span style="color: var(--color-error)"> *</span>{/if}
    </label>
  {/if}
  <input
    id={generatedId}
    {name}
    {type}
    {placeholder}
    {required}
    {disabled}
    {min}
    {max}
    {step}
    bind:value
    {oninput}
    aria-invalid={error ? 'true' : undefined}
    class={`text-input ${compact ? 'input-compact' : ''} ${error ? 'input-invalid' : ''} ${inputClass}`}
  />
  {#if error}
    <p class="field-error">{error}</p>
  {:else if helper}
    <p class="field-helper">{helper}</p>
  {/if}
</div>
