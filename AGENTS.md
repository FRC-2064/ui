# Heliconia (`@frc2064/ui`) Agent Design Playbook (`AGENTS.md`)

> Drop a pointer to this file in every FRC 2064 app's `AGENTS.md` (e.g. Cacao, Banyan):
> *"Before creating or editing UI, read `node_modules/@frc2064/ui/AGENTS.md` (and `DESIGN.md`) and follow every rule below."*

---

## 1. Mandatory Preflight

1. Import components from `@frc2064/ui`, motion presets from `@frc2064/ui/motion`, and theme helpers from `@frc2064/ui/theme`.
2. Ensure the app's stylesheet loads `@frc2064/ui/ui.css` after `@import "tailwindcss";`, and loads **Google Sans Flex + JetBrains Mono** via `<link>` in `<head>` (or `@import "@frc2064/ui/fonts.css";` as the **very first line** of CSS).
3. Design for **both Dark (`#131314`) and Light (`#F3F6FA`) themes** simultaneously using CSS role tokens (`var(--color-*)`) — never hardcoded hex colors or `text-white` / `bg-black` utilities.

---

## 2. Hard Bans (Never Do This)

- **NO `1px` borders on cards, lists, headers, or bottom nav bars.** Never write `border`, `border-b`, `divide-y`, or `card-outlined`. Separate surfaces with tonal contrast (`--color-surface` ↔ `--color-surface-container`) and spatial gaps (`3px` in `SegmentedList`, `10px–12px` in bento grids).
- **NO `box-shadow` on cards, tiles, or rows.** Shadows (`--elev-2`, `--elev-3`) are strictly for floating overlays (`Fab`, `M3Modal`, `M3Drawer`, `Toast`, `FilterPopover`).
- **NO raw HTML `<table>` elements for app data lists.** Use `SegmentedList` + `SegmentedRow`, or `DataGrid` when multi-column alignment and sorting are needed.
- **NO duplicated mobile/desktop markup.** Never write a `md:hidden` card loop plus a `hidden md:block` table loop for the same dataset — use one responsive `DataGrid` or `SegmentedList`.
- **NO Roboto, NO ALL-CAPS eyebrows, NO italic display headings.** Use calm sentence-case **Google Sans Flex** (`.type-display`, `.type-headline`, `.type-title`, `.type-body`, `.type-label`) and `.type-num` on every number. Keep `JetBrains Mono` (`.type-mono`) strictly for code, slugs, branches, model IDs, and JSON.
- **NO Panther Red (`#CD2030`) on UI controls, badges, active tabs, or focus rings.** Reserve `.brand-mark` / `#CD2030` exclusively for the 2064 crest/wordmark lockup.
- **NO outlined status chips and NO emojis as UI icons.** Use filled `StatusPill` variants (`success`, `warning`, `error`, `info`, `primary`, `teal`, `violet`, `neutral`) and `lucide-svelte` vector icons.
- **NO `auto` tracks in `DataGrid` `gridTemplate`.** Because each `SegmentedRow` is an independent CSS Grid, an `auto` column computes different widths per row and misaligns columns. Always use fixed `px` or `minmax(0, Nfr)` tracks (e.g. `172px` for an Actions column).
- **NO app-local `.panel`, `.banner-*`, `.table-input`, `.m3-checkbox`, or `.hero-surface` CSS.** Use the library components (`Card`, `Banner`, `M3Input`, `Checkbox`, `Switch`, `HeroBand`). If a pattern genuinely repeats across apps, add it upstream in `@frc2064/ui`.
- **NO custom chart animation timers or counting-number gimmicks.** `RingGauge`, `ProgressTile`, `RangeMeter`, `CapsuleBarChart`, `Sparkline`, and `ProportionBar` ship built-in viewport-triggered Google Health sweep-in animations (`animate={true}` by default, `prefers-reduced-motion` aware). Keep numerals calm and steady while strokes/fills sweep in.

---

## 3. Canonical Component Recipes

### 3.1 Standard Page Layout

```svelte
<script lang="ts">
  import { PageHeader, SectionHeader, MetricTile, ProgressTile } from '@frc2064/ui';
  import { Plus, Award } from 'lucide-svelte';
</script>

<PageHeader title="Expenses" stat="$12,345 across 84 requests">
  {#snippet actions()}
    <button type="button" class="btn btn-tonal">Export CSV</button>
    <button type="button" class="btn btn-filled">
      <Plus size={18} />
      <span>New request</span>
    </button>
  {/snippet}
</PageHeader>

<div class="space-y-6">
  <div class="grid gap-3 sm:grid-cols-3">
    <MetricTile label="Hack Club Bank" value="$14,820" status="Live synced" statusTone="success" />
    <MetricTile label="Region 15 account" value="$6,410" status="Verified Nov 28" />
    <ProgressTile
      label="Season grants goal"
      value="$18.4k / $27k"
      subtitle="68% awarded · 3 active"
      percent={68}
      tone="teal"
      icon={Award}
    />
  </div>
</div>
```

### 3.2 Segmented List with Expandable Detail & Trailing CTA

```svelte
<script lang="ts">
  import { SectionHeader, SegmentedList, SegmentedRow, StatusPill, Avatar, CodeBlock } from '@frc2064/ui';
  import { Plus } from 'lucide-svelte';
</script>

<SectionHeader title="Recent runs" actionLabel="Full audit log" actionHref="/logs" />

<SegmentedList ariaLabel="Recent runs">
  {#each runs as run (run.id)}
    <SegmentedRow
      meta={`${run.repo} · ${run.time}`}
      title={run.student}
      subtitle={run.prompt}
      expandable
    >
      {#snippet leading()}
        <Avatar name={run.student} tone="teal" />
      {/snippet}
      {#snippet trailing()}
        <div class="text-right">
          <p class="type-title type-num">{run.cost}</p>
          <StatusPill tone="success" size="sm">Completed</StatusPill>
        </div>
      {/snippet}
      {#snippet detail()}
        <CodeBlock label="Prompt" code={run.fullPrompt} />
      {/snippet}
    </SegmentedRow>
  {/each}

  {#snippet footerAction()}
    <button type="button" class="btn btn-surface w-full">
      <Plus size={18} />
      <span>New request</span>
    </button>
  {/snippet}
</SegmentedList>
```

### 3.3 Responsive `DataGrid` (Replaces All Bordered Tables)

```svelte
<script lang="ts">
  import { DataGrid, FilterBar, StatusPill, type DataGridColumn } from '@frc2064/ui';

  const columns: DataGridColumn[] = [
    { key: 'title', label: 'Item & supplier', sortable: true },
    { key: 'category', label: 'Category', hideBelowMd: true },
    { key: 'status', label: 'Status' },
    { key: 'amount', label: 'Amount', align: 'right', sortable: true }
  ];
</script>

<FilterBar options={statusFilters} bind:value={statusFilter} bind:search={query} showSearch />

<DataGrid
  {columns}
  rows={filteredRows}
  rowKey={(r) => r.id}
  gridTemplate="minmax(0, 2fr) minmax(0, 1fr) 140px 120px"
  bind:sortBy
  bind:sortDir
  interactive
  onrowclick={openEdit}
>
  {#snippet row(item)}
    <div class="min-w-0">
      <p class="type-title truncate">{item.title}</p>
      <p class="type-body-sm truncate" style="color: var(--color-on-surface-variant)">{item.vendor}</p>
    </div>
    <span class="hidden md:block type-body-sm" style="color: var(--color-on-surface-variant)">
      {item.category}
    </span>
    <div><StatusPill tone={item.tone} size="sm">{item.statusLabel}</StatusPill></div>
    <span class="type-title type-num md:text-right">{item.formattedAmount}</span>
  {/snippet}
</DataGrid>
```

### 3.4 Metrics, Range Caps & System Status

```svelte
<div class="grid gap-3 lg:grid-cols-12">
  <Card class="lg:col-span-4 flex items-center justify-center">
    <RingGauge value={32} max={50} label="Monthly cap" sublabel="$32 of $50" />
  </Card>
  <MetricTile class="lg:col-span-8" label="Runs this week" value={48} unit="runs" status="Bot live" statusTone="success">
    {#snippet chart()}
      <CapsuleBarChart items={dailyRuns} goal={10} />
    {/snippet}
  </MetricTile>
</div>

<div class="grid gap-3 md:grid-cols-2">
  <Card class="space-y-4">
    <RangeMeter label="Maya K." valueText="$4.10 / $10" value={4.1} max={10} targetMax={7.5} status="In range" statusTone="success" />
    <RangeMeter label="Devon R." valueText="$8.90 / $10" value={8.9} max={10} targetMax={7.5} status="Near cap" statusTone="warning" />
  </Card>
  <div class="grid grid-cols-2 gap-2.5">
    <StatusTile title="Discord" status="Online" statusTone="success" icon={MessageSquare} />
    <StatusTile title="Vertex AI" status="Ready" statusTone="success" icon={Sparkles} />
  </div>
</div>
```

---

### 3.5 Project naming and botanical dashboard identity

**Naming convention:** Always name new FRC Team 2064 software projects after tropical plants or jungle flora (this UI library itself is **Heliconia**). Choose a distinct plant that isn't already taken by another team project, and pair it with its own botanical banner and circular mark in `@frc2064/ui`.

Pair `LandscapeMark` in the `SiteHeader` brand snippet with `LandscapeBand` in place of the overview `PageHeader`. Use the same variant for both. Each design depicts its namesake plant, with pines for Canopy. Keep tools, robots, cameras and other activity symbols out of the art. Preserve a separate 2064 wordmark.

```svelte
<script lang="ts">
  import { LandscapeBand, LandscapeMark } from '@frc2064/ui';
</script>

<a href="/" class="flex items-center gap-2">
  <LandscapeMark variant="kapok" />
  <span class="type-title">Kapok</span>
</a>

<LandscapeBand variant="kapok" title="Pit dashboard" description="Competition schedule" />
```

For a dense board, use `LandscapeScene` behind existing content in a positioned, clipped card. See **DESIGN.md §8** for the public plant pairs, compact usage and icon export guidance. Verify the mark at 32px and check that the plant stays visible without obscuring text or actions at phone and desktop widths.

---

## 4. Button Emphasis Hierarchy

Use one primary button per header/modal. Pair it with calmer tonal or text controls:

1. **`.btn-filled`** — single highest-priority submit or page CTA (`Save settings`, `New request`).
2. **`.btn-tonal`** — Google Health primary-container pill (`+ Log`, `Start`, `Sync GitHub org`, `Edit`).
3. **`.btn-surface`** — full-width pill action anchored beneath a `SegmentedList` (`+ Log activity`).
4. **`.btn-secondary`** — neutral tonal secondary action.
5. **`.btn-text`** — low-emphasis inline links (`See all`, `Cancel`, `All repos`).
6. **`.btn-danger`** — destructive or pause actions (`Emergency pause`, `Disable`).
7. **`.btn-subtle`** — rare hairline utility pill at the bottom of a long feed (`History`).

---

## 5. Pre-Delivery Visual Checklist

Before finishing any UI change, verify all 8 checks:

1. **Dark & Light parity:** Toggle `<html data-theme>` between `dark` and `light` — zero unreadable text, zero white flashes, neutral pills inside cards stay recessed.
2. **Zero border creep:** Grep changed templates for `border`, `divide-y`, `shadow`, `card-outlined`, `chip-outlined`, `data-table`, `t-display`, `t-eyebrow` — none should appear.
3. **Typography:** Sentence-case headings in `Google Sans Flex`, `.type-num` on every figure, `JetBrains Mono` only on code/IDs/slugs.
4. **Segmented rhythm:** Stacked items use `SegmentedList` / `DataGrid` (`3px` gap, `20px` outer / `4px` inner corners).
5. **Mobile & Desktop:** Check `390px` and `1280px` — zero horizontal scroll, `BottomNav` replaces `SiteHeader` tabs below `md`, single markup block per list.
6. **Panther Red discipline:** `#CD2030` appears only on the 2064 logo lockup.
7. **Accessibility:** Visible keyboard focus rings, icon-only buttons carry `title` + `aria-label`, dialogs use `M3Modal` / `M3Drawer` (built-in focus trap + Escape).
8. **Typecheck & tests:** Run `npm run check` and `npm test`.

---

## 6. Public Marketing Websites (`@frc2064/ui/brand.css`)

For public-facing FRC 2064 sites (`2064.team`, `docs.2064.team`, outreach sites), layer `@frc2064/ui/brand.css` right after `@frc2064/ui/ui.css` and load `Roboto Flex` + `Roboto` (`@frc2064/ui/fonts-brand.css`):

- **Allowed in website mode:** Panther Red (`#CD2030`) on primary CTAs, active nav pills, and `.brand-rule` accents; **`Roboto Black Italic`** (`.brand-display`, `.brand-heading`, `.brand-title`) on display/section headings and robot names; subtle `.flair-iso` geometric isogrid pattern on hero, CTA, and footer bands; `.brand-marquee-window` / `.brand-marquee-track` scrolling sponsor rails; `.brand-logo-plate` theme-safe logo frames.
- **Still strictly enforced:** Zero `1px` card/list/header borders, zero card drop shadows, borderless tonal surfaces, sentence-case buttons & nav pills (no ALL-CAPS italic buttons), `Roboto Regular (400)` / `Medium (500)` for body and captions (never `300` Light on small UI copy), and Dark + Light parity.
