<script lang="ts">
  import { LandscapeBand, LandscapeMark } from '$lib/index';

  const apps = [
    { variant: 'heliconia', title: 'Heliconia', description: 'UI component library and design system' },
    { variant: 'canopy', title: 'Canopy', description: 'Discord bot and calendar sync' },
    { variant: 'cacao', title: 'Cacao', description: 'Income and expenses' },
    { variant: 'bromeliad', title: 'Bromeliad', description: 'Robot recording' },
    { variant: 'kapok', title: 'Kapok', description: 'Pit operations and transfers' },
    { variant: 'monstera', title: 'Monstera', description: 'Match scouting and team analysis' },
    { variant: 'rhizome', title: 'Rhizome', description: 'Autonomous route planning' },
    { variant: 'liana', title: 'Liana', description: 'Robot controls and telemetry' },
    { variant: 'banyan', title: 'Banyan', description: 'Code reviews and agent activity' }
  ] as const;
</script>

<div class="space-y-3">
  {#each apps as app (app.variant)}
    <div class="flex items-center gap-3 sm:gap-6">
      <LandscapeMark variant={app.variant} size={56} />
      <LandscapeBand {...app} class="min-w-0 flex-1" />
    </div>
  {/each}
</div>
