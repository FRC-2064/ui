<script lang="ts" module>
  export type HeroTone = 'neutral' | 'blue' | 'teal' | 'violet';
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';

  /**
   * Google Health ambient domain-tinted top hero band that transitions via a
   * 28px rounded sheet edge into the main `--color-surface` canvas below.
   */
  interface Props {
    tone?: HeroTone;
    class?: string;
    children?: Snippet;
    sheet?: Snippet;
  }

  let {
    tone = 'neutral',
    class: className = '',
    children,
    sheet
  }: Props = $props();

  const toneBackground: Record<HeroTone, string> = {
    neutral: 'var(--color-surface-container)',
    blue: 'var(--color-ambient-blue)',
    teal: 'var(--color-ambient-teal)',
    violet: 'var(--color-ambient-violet)'
  };
</script>

<section
  class={`relative overflow-hidden ${className}`}
  style={`background: ${toneBackground[tone]}; color: var(--color-on-surface);`}
>
  {#if children}
    <div class={sheet ? 'px-5 pt-6 pb-7 sm:px-7 sm:pt-8' : 'px-5 py-6 sm:px-7 sm:py-8'}>
      {@render children()}
    </div>
  {/if}

  {#if sheet}
    <div
      class="rounded-t-[28px] px-5 pt-6 pb-6 sm:px-7"
      style="background: var(--color-surface); color: var(--color-on-surface);"
    >
      {@render sheet()}
    </div>
  {/if}
</section>
