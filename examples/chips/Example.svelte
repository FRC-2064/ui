<script lang="ts">
  import { StatusPill, StatusText, Card } from '$lib/index';
  import { Check, AlertTriangle, Sparkles } from 'lucide-svelte';
</script>

<div class="space-y-4">
  <Card padding="sm" class="space-y-3">
    <p class="type-label" style="color: var(--color-on-surface-variant)">
      StatusText — Focus default for dense lists (only warnings and errors pull color)
    </p>
    <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
      <StatusText label="Cleared" tone="success" fallback="Nov 24" />
      <StatusText label="Pending review" tone="warning" fallback="Nov 26" />
      <StatusText label="Sync failed" tone="error" fallback="2 min ago" />
      <StatusText label="Online" tone="success" />
    </div>

    <p class="type-label pt-1" style="color: var(--color-on-surface-variant)">
      Inline mode — audits and side-by-side status comparison
    </p>
    <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
      <StatusText label="Cleared" tone="success" mode="inline" />
      <StatusText label="In transit" tone="info" mode="inline" />
      <StatusText label="Missing receipt" tone="warning" mode="inline" />
      <StatusText label="Rejected" tone="error" mode="inline" />
    </div>
  </Card>

  <div class="space-y-2">
    <p class="type-label" style="color: var(--color-on-surface-variant)">
      StatusPill — reserved for expanded row details and consequential blockers
    </p>
    <div class="flex flex-wrap items-center gap-2">
      <StatusPill tone="success" icon={Check}>In range</StatusPill>
      <StatusPill tone="warning" icon={AlertTriangle}>Near cap</StatusPill>
      <StatusPill tone="error">Over limit</StatusPill>
      <StatusPill tone="info" icon={Sparkles}>Code PR</StatusPill>
      <StatusPill tone="primary">Approved</StatusPill>
      <StatusPill tone="teal">Active</StatusPill>
      <StatusPill tone="violet">Grant</StatusPill>
      <StatusPill tone="neutral-canvas">On canvas</StatusPill>
      <StatusPill tone="success" size="sm">Small</StatusPill>
    </div>

    <!-- Inside a card, neutral pills automatically recess to surface canvas tone. -->
    <Card padding="sm" class="flex flex-wrap items-center gap-2">
      <span class="type-body-sm" style="color: var(--color-on-surface-variant)">Inside a card:</span>
      <StatusPill tone="neutral" size="sm">44 left</StatusPill>
      <StatusPill tone="neutral" size="sm">No data</StatusPill>
      <StatusPill tone="warning" size="sm">Awaiting approval</StatusPill>
    </Card>
  </div>
</div>
