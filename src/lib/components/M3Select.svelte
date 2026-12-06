<script lang="ts" module>
  export interface SelectOption {
    value: string;
    label: string;
  }
</script>

<script lang="ts">
  interface Props {
    label?: string;
    value?: string;
    options: SelectOption[];
    required?: boolean;
    disabled?: boolean;
    compact?: boolean;
    helper?: string;
    error?: string;
    id?: string;
    name?: string;
    class?: string;
    onchange?: (event: Event) => void;
  }

  let {
    label,
    value = $bindable(''),
    options = [],
    required = false,
    disabled = false,
    compact = false,
    helper,
    error,
    id,
    name,
    class: className = '',
    onchange
  }: Props = $props();

  const selectId = $derived(
    id || (label ? `sel_${label.toLowerCase().replace(/[^a-z0-9]/g, '_')}` : undefined)
  );
</script>

<div class={`field ${className}`}>
  {#if label}
    <label for={selectId} class="field-label">
      {label}
      {#if required}<span style="color: var(--color-error)"> *</span>{/if}
    </label>
  {/if}
  <select
    id={selectId}
    {name}
    bind:value
    {required}
    {disabled}
    {onchange}
    aria-invalid={error ? 'true' : undefined}
    class={`select-input ${compact ? 'input-compact' : ''} ${error ? 'input-invalid' : ''}`}
  >
    {#each options as opt (opt.value)}
      <option value={opt.value}>{opt.label}</option>
    {/each}
  </select>
  {#if error}
    <p class="field-error">{error}</p>
  {:else if helper}
    <p class="field-helper">{helper}</p>
  {/if}
</div>
