<script lang="ts">
  import { StatusPill, Card } from '$lib/index';
  import { Check, AlertTriangle, Sparkles } from 'lucide-svelte';
</script>

<div class="space-y-3">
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
    <StatusPill tone="success" size="sm">Cleared</StatusPill>
  </Card>
</div>
