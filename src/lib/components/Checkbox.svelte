<script lang="ts">
  import { Check } from 'lucide-svelte';

  /**
   * Borderless tonal Material 3 checkbox backed by a native visually-hidden
   * `<input type="checkbox">` for full form submission, keyboard navigation,
   * and screen-reader accessibility.
   */
  interface Props {
    checked?: boolean;
    label?: string;
    description?: string;
    disabled?: boolean;
    name?: string;
    value?: string;
    ariaLabel?: string;
    onchange?: (checked: boolean) => void;
    class?: string;
  }

  let {
    checked = $bindable(false),
    label,
    description,
    disabled = false,
    name,
    value,
    ariaLabel,
    onchange,
    class: className = ''
  }: Props = $props();

  const uid = $props.id();
  const descId = `${uid}-desc`;

  function handleChange(e: Event & { currentTarget: HTMLInputElement }) {
    checked = e.currentTarget.checked;
    onchange?.(checked);
  }
</script>

<label
  class={`m3-checkbox-label inline-flex gap-3 ${description ? 'items-start' : 'items-center'} ${
    disabled ? 'is-disabled cursor-not-allowed opacity-40' : 'cursor-pointer'
  } ${className}`}
>
  <input
    type="checkbox"
    class="m3-checkbox-input sr-only"
    bind:checked
    {disabled}
    {name}
    {value}
    aria-label={ariaLabel}
    aria-describedby={description ? descId : undefined}
    onchange={handleChange}
  />

  <span
    class={`m3-checkbox-box ${description ? 'mt-0.5' : ''}`}
    class:is-checked={checked}
    aria-hidden="true"
  >
    {#if checked}
      <Check size={14} strokeWidth={2.75} />
    {/if}
  </span>

  {#if label || description}
    <span class="min-w-0">
      {#if label}
        <span class="type-body block font-medium" style="color: var(--color-on-surface)">
          {label}
        </span>
      {/if}
      {#if description}
        <span
          id={descId}
          class="type-body-sm mt-0.5 block"
          style="color: var(--color-on-surface-variant)"
        >
          {description}
        </span>
      {/if}
    </span>
  {/if}
</label>

<style>
  .m3-checkbox-input:focus-visible + .m3-checkbox-box {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }
  .m3-checkbox-label:active:not(.is-disabled) .m3-checkbox-box {
    border-radius: 8px;
  }
</style>
