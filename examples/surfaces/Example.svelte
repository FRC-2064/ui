<script lang="ts">
  import { Card, HeroBand, SectionHeader, StatusPill } from '$lib/index';
</script>

<div class="space-y-4">
  <!-- Zero borders, zero card shadows: depth comes purely from tonal stepping. -->
  <div class="grid gap-3 sm:grid-cols-4">
    <Card padding="md">
      <p class="type-title">Default card</p>
      <p class="type-body-sm mt-1" style="color: var(--color-on-surface-variant)">surface-container</p>
    </Card>
    <Card variant="tinted" padding="md">
      <p class="type-title">Tinted card</p>
      <p class="type-body-sm mt-1" style="color: var(--color-on-surface-variant)">container-high</p>
    </Card>
    <Card padding="md">
      <p class="type-title mb-2">Nested well</p>
      <Card variant="recessed" padding="sm">
        <p class="type-body-sm" style="color: var(--color-on-surface-variant)">Recessed chart bed</p>
      </Card>
    </Card>
    <Card interactive padding="md" onclick={() => {}}>
      <p class="type-title">Interactive</p>
      <p class="type-body-sm mt-1" style="color: var(--color-on-surface-variant)">Hover tint + press morph</p>
    </Card>
  </div>

  <HeroBand tone="violet" class="rounded-[24px] overflow-hidden">
    <div class="flex items-center justify-between gap-3">
      <div>
        <p class="type-headline">Ambient hero band</p>
        <p class="type-body-sm mt-0.5" style="color: var(--color-on-surface-variant)">
          Domain-tinted backdrop curving seamlessly into the main canvas sheet
        </p>
      </div>
      <StatusPill tone="violet">2026–2027</StatusPill>
    </div>

    {#snippet sheet()}
      <SectionHeader title="Sheet content" actionLabel="See all" />
      <p class="type-body-sm" style="color: var(--color-on-surface-variant)">
        Cards and segmented lists live cleanly inside the curved surface sheet.
      </p>
    {/snippet}
  </HeroBand>
</div>
