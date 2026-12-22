<script lang="ts">
  import { LandscapeMark, LandscapeScene, StatusPill, type HeroTone } from '$lib/index';
  import { ArrowUpRight, Code2, Globe, Play } from 'lucide-svelte';
  import type { TeamApp } from './apps';

  let { app }: { app: TeamApp } = $props();

  const toneBackground: Record<HeroTone, string> = {
    neutral: 'var(--color-surface-container)',
    blue: 'var(--color-ambient-blue)',
    teal: 'var(--color-ambient-teal)',
    violet: 'var(--color-ambient-violet)'
  };

  const bg = $derived(toneBackground[app.tone]);

  const primaryAriaLabel = $derived(
    app.linkKind === 'live'
      ? `Open ${app.name} at ${app.destinationLabel}`
      : app.linkKind === 'demo'
        ? `Open interactive demo for ${app.name} at ${app.destinationLabel}`
        : `View ${app.name} on GitHub (${app.destinationLabel})`
  );
</script>

<article
  class="app-card @container"
  style={`background: ${bg}; color: var(--color-on-surface);`}
>
  {#if app.variant}
    <LandscapeScene variant={app.variant} />
  {:else}
    <!-- Bespoke subtle geometric grid backdrop for non-botanical utility apps (e.g. Bin Studio). -->
    <svg
      aria-hidden="true"
      class="bin-backdrop"
      viewBox="0 0 420 220"
      preserveAspectRatio="xMaxYMax slice"
    >
      <defs>
        <linearGradient id="bin-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="var(--color-surface-container)" stop-opacity="0" />
          <stop offset="100%" stop-color="var(--color-primary-container)" stop-opacity="0.72" />
        </linearGradient>
      </defs>
      <rect width="420" height="220" fill="url(#bin-fade)" />
      <g
        fill="none"
        stroke="var(--color-primary)"
        stroke-opacity="0.16"
        stroke-width="2"
        stroke-linejoin="round"
      >
        <polygon points="270,34 320,60 270,86 220,60" />
        <polygon points="320,60 370,86 320,112 270,86" />
        <polygon points="270,86 320,112 270,138 220,112" />
        <polygon points="320,112 370,138 320,164 270,138" />
        <polygon points="370,86 420,112 370,138 320,112" />
      </g>
      <g fill="var(--color-primary)" opacity="0.22" transform="translate(278 66) scale(2.85)">
        <path
          fill-rule="evenodd"
          d="M20 1 38 10 38 29 20 39 2 29 2 10ZM7 11 20 17.7 33 11 20 4.7ZM6 15 6 26.7 18 33.3 18 21ZM22 21 22 33.3 34 26.7 34 15Z"
        />
        <path d="M8 26 8 19 16 23 16 30.5ZM24 23 32 19 32 26 24 30.5Z" />
      </g>
    </svg>
  {/if}

  <div class="relative flex h-full flex-col justify-between gap-5">
    <div class="copy space-y-3">
      <div class="flex items-center gap-3">
        {#if app.variant}
          <LandscapeMark variant={app.variant} size={44} />
        {:else}
          <div class="bin-mark" aria-hidden="true">
            <svg viewBox="0 0 40 40" width="24" height="24" fill="currentColor">
              <path
                fill-rule="evenodd"
                d="M20 1 38 10 38 29 20 39 2 29 2 10ZM7 11 20 17.7 33 11 20 4.7ZM6 15 6 26.7 18 33.3 18 21ZM22 21 22 33.3 34 26.7 34 15Z"
              />
              <path d="M8 26 8 19 16 23 16 30.5ZM24 23 32 19 32 26 24 30.5Z" />
            </svg>
          </div>
        {/if}

        <div class="min-w-0">
          <h3 class="type-headline truncate">
            <a
              href={app.href}
              target="_blank"
              rel="noopener noreferrer"
              class="card-primary-link"
              aria-label={primaryAriaLabel}
            >
              {app.name}
            </a>
          </h3>
          {#if app.runtimeTag}
            <p class="type-body-sm" style="color: var(--color-on-surface-variant)">
              {app.runtimeTag}
            </p>
          {/if}
        </div>
      </div>

      <p class="type-body" style="color: var(--color-on-surface-variant)">
        {app.description}
      </p>
    </div>

    <div class="copy flex flex-wrap items-center gap-2">
      {#if app.linkKind === 'live'}
        <StatusPill tone="primary" size="sm" icon={Globe}>
          <span class="type-mono">{app.destinationLabel}</span>
          <ArrowUpRight size={13} class="card-arrow shrink-0" aria-hidden="true" />
        </StatusPill>
      {:else if app.linkKind === 'demo'}
        <StatusPill tone="teal" size="sm" icon={Play}>
          <span class="type-mono">{app.destinationLabel}</span>
          <ArrowUpRight size={13} class="card-arrow shrink-0" aria-hidden="true" />
        </StatusPill>
      {:else}
        <StatusPill tone="neutral-canvas" size="sm" icon={Code2}>
          <span class="type-mono">{app.destinationLabel}</span>
          <ArrowUpRight size={13} class="card-arrow shrink-0" aria-hidden="true" />
        </StatusPill>
      {/if}

      {#if app.repoUrl && app.linkKind !== 'github'}
        <a
          href={app.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          class="repo-link chip chip-on-canvas chip-sm"
          aria-label={`View ${app.name} source on GitHub`}
          title={`View ${app.name} on GitHub`}
        >
          <Code2 size={12} class="shrink-0" aria-hidden="true" />
          <span>GitHub</span>
        </a>
      {/if}
    </div>
  </div>
</article>

<style>
  .app-card {
    position: relative;
    display: block;
    overflow: hidden;
    border-radius: 24px;
    padding: 20px 22px;
    min-height: 176px;
    transition:
      transform var(--dur-fast-spatial) var(--ease-fast-spatial),
      border-radius var(--dur-fast-spatial) var(--ease-fast-spatial),
      filter var(--dur-fast-effects) var(--ease-fast-effects);
  }

  .app-card:hover {
    transform: translateY(-2px);
    filter: brightness(1.03);
  }

  .app-card:active {
    transform: translateY(0) scale(0.99);
    border-radius: 16px;
  }

  .app-card:has(.card-primary-link:focus-visible) {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  .card-primary-link {
    color: inherit;
    text-decoration: none;
  }

  .card-primary-link:focus-visible {
    outline: none;
  }

  .card-primary-link::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 1;
  }

  .repo-link {
    position: relative;
    z-index: 2;
    text-decoration: none;
    transition:
      background var(--dur-fast-effects) var(--ease-fast-effects),
      transform var(--dur-fast-spatial) var(--ease-fast-spatial);
  }

  .repo-link:hover {
    background: var(--color-surface-container-highest);
  }

  .repo-link:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  .app-card :global(.card-arrow) {
    transition: transform var(--dur-fast-spatial) var(--ease-fast-spatial);
  }

  .app-card:hover :global(.card-arrow) {
    transform: translate(1.5px, -1.5px);
  }

  .copy {
    max-width: 60%;
    overflow-wrap: anywhere;
  }

  @container (max-width: 460px) {
    .copy {
      max-width: 72%;
    }
  }

  @container (max-width: 340px) {
    .copy {
      max-width: 78%;
    }
  }

  .bin-mark {
    width: 44px;
    height: 44px;
    border-radius: 999px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--color-primary-container);
    color: var(--color-on-primary-container);
  }

  .bin-backdrop {
    position: absolute;
    inset: 0 0 0 auto;
    height: 100%;
    width: auto;
    max-width: 64%;
    pointer-events: none;
    mask-image: linear-gradient(to right, transparent, currentColor 36%);
  }

  @container (max-width: 460px) {
    .bin-backdrop {
      width: 56%;
      mask-image: linear-gradient(to right, transparent, transparent 20%, currentColor 80%);
    }
  }
</style>
