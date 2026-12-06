<script lang="ts">
  /**
   * Material 3 Expressive sine-wave divider with optional centered label
   * (e.g. `Yesterday`, `2025-2026`). Uses a repeating SVG pattern so the
   * wavelength stays crisp and uniform at any container width.
   */
  interface Props {
    label?: string;
    class?: string;
  }

  let { label, class: className = '' }: Props = $props();

  const uid = $props.id();
  const wavePath = 'M -12 5 Q -6 8.5, 0 5 T 12 5 T 24 5 T 36 5';
</script>

{#if label}
  <div
    class={`flex items-center gap-3 ${className}`}
    role="separator"
    aria-label={label}
  >
    <svg class="h-2.5 min-w-0 flex-1" aria-hidden="true">
      <defs>
        <pattern id={`${uid}-l`} width="24" height="10" patternUnits="userSpaceOnUse">
          <path
            d={wavePath}
            fill="none"
            stroke="var(--color-outline-variant)"
            stroke-width="1.5"
          />
        </pattern>
      </defs>
      <rect width="100%" height="10" fill={`url(#${uid}-l)`} />
    </svg>

    <span
      class="type-label-sm type-num shrink-0"
      style="color: var(--color-on-surface-subtle)"
    >
      {label}
    </span>

    <svg class="h-2.5 min-w-0 flex-1" aria-hidden="true">
      <defs>
        <pattern id={`${uid}-r`} width="24" height="10" patternUnits="userSpaceOnUse">
          <path
            d={wavePath}
            fill="none"
            stroke="var(--color-outline-variant)"
            stroke-width="1.5"
          />
        </pattern>
      </defs>
      <rect width="100%" height="10" fill={`url(#${uid}-r)`} />
    </svg>
  </div>
{:else}
  <div class={`w-full ${className}`} role="separator">
    <svg class="block h-2.5 w-full" aria-hidden="true">
      <defs>
        <pattern id={`${uid}-w`} width="24" height="10" patternUnits="userSpaceOnUse">
          <path
            d={wavePath}
            fill="none"
            stroke="var(--color-outline-variant)"
            stroke-width="1.5"
          />
        </pattern>
      </defs>
      <rect width="100%" height="10" fill={`url(#${uid}-w)`} />
    </svg>
  </div>
{/if}
