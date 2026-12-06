<script lang="ts" module>
  export type AvatarSize = 'sm' | 'md' | 'lg';
  export type AvatarTone =
    | 'neutral'
    | 'primary'
    | 'success'
    | 'warning'
    | 'error'
    | 'teal'
    | 'violet';
</script>

<script lang="ts">
  import { initialsOf } from '../initials';

  /**
   * Circular tonal avatar displaying either a supplied photograph (`src`) or a
   * crisp initials fallback derived via `initialsOf(name)`.
   */
  interface Props {
    name: string;
    src?: string;
    size?: AvatarSize;
    tone?: AvatarTone;
    class?: string;
  }

  let {
    name,
    src,
    size = 'md',
    tone = 'neutral',
    class: className = ''
  }: Props = $props();

  let imgFailed = $state(false);

  $effect(() => {
    src;
    imgFailed = false;
  });

  const sizeStyles: Record<AvatarSize, string> = {
    sm: 'width: 32px; height: 32px; font-size: 12px;',
    md: 'width: 38px; height: 38px; font-size: 13px;',
    lg: 'width: 48px; height: 48px; font-size: 16px;'
  };

  const toneStyles: Record<AvatarTone, string> = {
    neutral: 'background: var(--color-surface-container-high); color: var(--color-on-surface-variant);',
    primary: 'background: var(--color-primary-container); color: var(--color-on-primary-container);',
    success: 'background: var(--color-success-container); color: var(--color-on-success-container);',
    warning: 'background: var(--color-warning-container); color: var(--color-on-warning-container);',
    error: 'background: var(--color-error-container); color: var(--color-on-error-container);',
    teal: 'background: var(--color-teal-track); color: var(--color-on-teal-fill);',
    violet: 'background: var(--color-violet-track); color: var(--color-on-violet-fill);'
  };

  const showImage = $derived(Boolean(src) && !imgFailed);
  const initials = $derived(initialsOf(name));
</script>

<span
  class={`avatar ${className}`}
  style={`${sizeStyles[size]} ${toneStyles[tone]}`}
  role={showImage ? undefined : 'img'}
  aria-label={showImage ? undefined : name}
  title={name}
>
  {#if showImage}
    <img
      {src}
      alt={name}
      class="h-full w-full object-cover"
      onerror={() => (imgFailed = true)}
    />
  {:else}
    <span aria-hidden="true">{initials}</span>
  {/if}
</span>
