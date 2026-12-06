<script lang="ts">
  import {
    Avatar,
    Banner,
    Card,
    Checkbox,
    CodeBlock,
    EmptyState,
    Fab,
    StatusPill,
    Switch,
    WavyDivider,
    type AvatarTone
  } from '$lib/index';
  import { Inbox, Plus, Sparkles } from 'lucide-svelte';

  let allowPro = $state(true);
  let requireMentor = $state(false);
  let compactDigest = $state(true);

  let checkPerimeter = $state(true);
  let checkCanIds = $state(true);
  let checkReceipts = $state(false);

  let pauseDismissed = $state(false);
  let fabClicks = $state(0);

  const completedChecks = $derived(
    Number(checkPerimeter) + Number(checkCanIds) + Number(checkReceipts)
  );

  const avatarTones: Array<{ name: string; tone: AvatarTone; label: string }> = [
    { name: 'Sam Rivera', tone: 'neutral', label: 'Neutral' },
    { name: 'Maya Kowalski', tone: 'primary', label: 'Primary' },
    { name: 'Elena Park', tone: 'success', label: 'Success' },
    { name: 'Devon Reyes', tone: 'warning', label: 'Warning' },
    { name: 'Noah Patel', tone: 'error', label: 'Error' },
    { name: 'Priya Nair', tone: 'teal', label: 'Teal' },
    { name: 'Coach Alvarez', tone: 'violet', label: 'Violet' }
  ];

  const sampleCode = `export const banyanPolicy = {
  repo: 'FRC-2064/robot-2026',
  defaultModel: 'gemini-2.5-flash',
  escalateModel: 'gemini-2.5-pro',
  monthlyCapUsd: 10.0,
  requireMentorApproval: true
};`;
</script>

<div class="space-y-6">
  <div class="grid gap-3 md:grid-cols-2">
    <Card padding="md" class="space-y-4">
      <div class="flex items-center justify-between gap-2">
        <p class="type-title">Switches</p>
        <StatusPill tone={allowPro ? 'success' : 'neutral'} size="sm">
          {allowPro ? 'Pro enabled' : 'Flash only'}
        </StatusPill>
      </div>

      <div class="space-y-4">
        <Switch
          class="w-full"
          size="md"
          bind:checked={allowPro}
          label="Allow Gemini Pro runs"
          description="Permit students to escalate complex WPILib threads."
        />
        <Switch
          class="w-full"
          size="md"
          bind:checked={requireMentor}
          label="Require mentor PR approval"
          description="Hold merges to robot-2026 until a mentor signs off."
        />
        <Switch
          class="w-full"
          size="sm"
          bind:checked={compactDigest}
          label="Compact daily digest (sm)"
          description="Smaller switch density for compact table or drawer rows."
        />
      </div>
    </Card>

    <Card padding="md" class="flex flex-col justify-between gap-4">
      <div class="space-y-4">
        <div class="flex items-center justify-between gap-2">
          <p class="type-title">Checkboxes</p>
          <StatusPill tone={completedChecks === 3 ? 'success' : 'neutral'} size="sm" class="type-num">
            {completedChecks} of 3 complete
          </StatusPill>
        </div>

        <div class="space-y-3.5">
          <Checkbox
            bind:checked={checkPerimeter}
            label="Bumper & frame perimeter verified"
            description="Confirmed under 120 in perimeter ahead of district inspection."
          />
          <Checkbox
            bind:checked={checkCanIds}
            label="CAN bus IDs documented in README"
            description="Swerve modules 1–4 and intake TalonFX controllers mapped."
          />
          <Checkbox
            bind:checked={checkReceipts}
            label="McMaster-Carr receipts uploaded"
            description="Reconciles hardware purchases with Hack Club Bank."
          />
        </div>
      </div>
    </Card>
  </div>

  <div class="space-y-2.5">
    <Banner tone="info" title="GitHub App sync scheduled">
      Repository permissions for <code class="type-mono">FRC-2064</code> refresh automatically every
      <span class="type-num">15</span> minutes.
    </Banner>
    <Banner tone="success" title="Hack Club Bank reconciled">
      All <span class="type-num">84</span> season transactions match bank statements as of
      <span class="type-num">Nov 27</span>.
    </Banner>
    <Banner tone="warning" title="Monthly AI budget at 82%">
      Team spend is <span class="type-num">$41.10</span> of <span class="type-num">$50.00</span> with
      <span class="type-num">4</span> days left in the billing cycle.
    </Banner>

    {#if !pauseDismissed}
      <Banner
        tone="error"
        title="Emergency pause active"
        dismissible
        ondismiss={() => {
          pauseDismissed = true;
        }}
      >
        Banyan bot runs are paused by a mentor while investigating a retry loop.
        {#snippet action()}
          <button
            type="button"
            class="btn btn-surface btn-sm"
            onclick={() => {
              pauseDismissed = true;
            }}
          >
            Resume bot
          </button>
        {/snippet}
      </Banner>
    {:else}
      <div class="flex justify-end">
        <button
          type="button"
          class="btn btn-text btn-sm"
          onclick={() => {
            pauseDismissed = false;
          }}
        >
          Restore alert banner
        </button>
      </div>
    {/if}
  </div>

  <WavyDivider label="Identity, code & actions" />

  <div class="grid gap-3 md:grid-cols-12">
    <Card padding="md" class="space-y-4 md:col-span-7">
      <p class="type-title">Avatars — sizes & tones</p>

      <div class="flex flex-wrap items-center gap-4">
        <div class="flex items-center gap-2">
          <Avatar name="Maya Kowalski" size="sm" tone="primary" />
          <span class="type-label-sm" style="color: var(--color-on-surface-variant)">sm</span>
        </div>
        <div class="flex items-center gap-2">
          <Avatar name="Maya Kowalski" size="md" tone="primary" />
          <span class="type-label-sm" style="color: var(--color-on-surface-variant)">md</span>
        </div>
        <div class="flex items-center gap-2">
          <Avatar name="Maya Kowalski" size="lg" tone="primary" />
          <span class="type-label-sm" style="color: var(--color-on-surface-variant)">lg</span>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        {#each avatarTones as item (item.tone)}
          <div class="flex flex-col items-center gap-1">
            <Avatar name={item.name} tone={item.tone} />
            <span class="type-label-sm" style="color: var(--color-on-surface-subtle)">
              {item.label}
            </span>
          </div>
        {/each}
      </div>
    </Card>

    <Card padding="md" class="flex flex-col justify-between gap-4 md:col-span-5">
      <div>
        <p class="type-title">Floating action button</p>
        <p class="type-body-sm mt-0.5" style="color: var(--color-on-surface-variant)">
          M3 Expressive squircle FAB shown inline in extended and icon-only forms.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <Fab
          icon={Plus}
          label="New request"
          fixed={false}
          onclick={() => {
            fabClicks += 1;
          }}
        />
        <Fab
          icon={Sparkles}
          ariaLabel="Ask Banyan"
          fixed={false}
          onclick={() => {
            fabClicks += 1;
          }}
        />
      </div>

      <p class="type-body-sm type-num" style="color: var(--color-on-surface-subtle)">
        {fabClicks === 0 ? 'Press either FAB to preview press morph physics' : `Triggered ${fabClicks} ${fabClicks === 1 ? 'time' : 'times'}`}
      </p>
    </Card>
  </div>

  <CodeBlock label="banyan/policy.ts" copyable code={sampleCode} />

  <EmptyState
    icon={Inbox}
    title="No flagged runs this week"
    description="Every Discord coding thread stayed within student budget caps and passed automated checks."
  >
    {#snippet action()}
      <button type="button" class="btn btn-tonal">Browse all runs</button>
    {/snippet}
  </EmptyState>
</div>
