<script lang="ts" module>
  export type SwitchSize = 'sm' | 'md';
</script>

<script lang="ts">
  import { Check } from 'lucide-svelte';

  /**
   * Material 3 Expressive pill toggle switch using `.m3-switch` and
   * `.m3-switch-thumb`, displaying a crisp check icon inside the thumb when
   * enabled.
   */
  interface Props {
    checked?: boolean;
    label?: string;
    description?: string;
    size?: SwitchSize;
    disabled?: boolean;
    ariaLabel?: string;
    onchange?: (checked: boolean) => void;
    class?: string;
  }

  let {
    checked = $bindable(false),
    label,
    description,
    size = 'md',
    disabled = false,
    ariaLabel,
    onchange,
    class: className = ''
  }: Props = $props();

  const uid = $props.id();
  const switchId = `${uid}-switch`;
  const labelId = `${uid}-label`;
  const descId = `${uid}-desc`;

  const hasText = $derived(Boolean(label || description));

  function toggle() {
    if (disabled) return;
    checked = !checked;
    onchange?.(checked);
  }
</script>

{#if hasText}
  <label
    for={switchId}
    class={`inline-flex items-center justify-between gap-3 ${
      disabled ? 'cursor-not-allowed' : 'cursor-pointer'
    } ${className}`}
  >
    <span class={`min-w-0 ${disabled ? 'opacity-40' : ''}`}>
      {#if label}
        <span
          id={labelId}
          class="type-body block font-medium"
          style="color: var(--color-on-surface)"
        >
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

    <button
      id={switchId}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-labelledby={!ariaLabel && label ? labelId : undefined}
      aria-describedby={description ? descId : undefined}
      {disabled}
      onclick={toggle}
      class={`m3-switch ${size === 'sm' ? 'm3-switch-sm' : ''}`}
    >
      <span class="m3-switch-thumb" aria-hidden="true">
        {#if checked}
          <Check size={size === 'sm' ? 12 : 14} strokeWidth={2.75} />
        {/if}
      </span>
    </button>
  </label>
{:else}
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    {disabled}
    onclick={toggle}
    class={`m3-switch ${size === 'sm' ? 'm3-switch-sm' : ''} ${className}`}
  >
    <span class="m3-switch-thumb" aria-hidden="true">
      {#if checked}
        <Check size={size === 'sm' ? 12 : 14} strokeWidth={2.75} />
      {/if}
    </span>
  </button>
{/if}
