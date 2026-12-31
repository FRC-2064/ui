# Heliconia (`@frc2064/ui`) Agent Design Playbook (`AGENTS.md`)

> Drop a pointer to this file in every FRC 2064 app's `AGENTS.md` (e.g. Cacao, Banyan):
> *"Before creating or editing UI, read `node_modules/@frc2064/ui/AGENTS.md` (and `DESIGN.md`) and follow every rule below."*

---

## 1. Mandatory Preflight

1. Import components from `@frc2064/ui`, motion presets from `@frc2064/ui/motion`, theme helpers from `@frc2064/ui/theme`, and reactive viewport helpers (`phone`, `narrowPhone`, `coarsePointer`, `createMediaQuery`) from `@frc2064/ui` or `@frc2064/ui/viewport`.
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
- **NO outlined status chips, NO emojis as UI icons, and NO pill spam in dense lists.** Follow the **Focus** default: use `StatusText` in lists, grids, and directories so routine rows display calm context/dates (`fallback`) while warnings and errors surface with one semantic colored icon + short reason. Reserve filled `StatusPill` (`success`, `warning`, `error`, `info`, `primary`, `teal`, `violet`, `neutral`) for expanded details, focused headers, or consequential blockers — never wrap routine `Cleared`/`Completed`/`Online` rows, categories, or dates in colored pills, and never repeat the same status across a heading count, pill, and action. Keep `lucide-svelte` vector icons everywhere.
- **NO `auto` tracks in `DataGrid` `gridTemplate`.** Because each `SegmentedRow` is an independent CSS Grid, an `auto` column computes different widths per row and misaligns columns. Always use fixed `px` or `minmax(0, Nfr)` tracks (e.g. `172px` for an Actions column).
- **NO app-local `.panel`, `.banner-*`, `.table-input`, `.m3-checkbox`, `.hero-surface`, `.view-tabs`, or `[role="dialog"]` override CSS.** Use the library components (`Card`, `Banner`, `M3Input`, `Checkbox`, `Switch`, `HeroBand`, `PageHeader` with `compactMobile`, `FilterDrawer`, `Directory`, `ActionMenu`, `SegmentedToggle` with `responsive`, `M3Drawer` with `mobileBottom`) and opt-in utilities (`.form-actions`, `.mobile-action-bar`). If a pattern genuinely repeats across apps, add it upstream in `@frc2064/ui`.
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
    <MetricTile label="Hack Club Bank" value="$14,820" note="Live synced" />
    <MetricTile label="Region 15 account" value="$6,410" note="Verified Nov 28" />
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

### 3.2 Segmented List with Focus Status (`StatusText`), Expandable Detail & Trailing CTA

```svelte
<script lang="ts">
  import { SectionHeader, SegmentedList, SegmentedRow, StatusText, StatusPill, Avatar, CodeBlock } from '@frc2064/ui';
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
          <!-- Routine states show calm fallback context; warning/error show a colored icon + reason. -->
          <StatusText label={run.statusLabel} tone={run.statusTone} fallback={run.time} />
        </div>
      {/snippet}
      {#snippet detail()}
        <div class="space-y-3">
          <StatusPill tone={run.statusTone} size="sm">{run.statusLabel}</StatusPill>
          <CodeBlock label="Prompt" code={run.fullPrompt} />
        </div>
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

### 3.3 Responsive `DataGrid` with Focus Status (Replaces All Bordered Tables)

```svelte
<script lang="ts">
  import { DataGrid, FilterBar, StatusText, type DataGridColumn } from '@frc2064/ui';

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
  gridTemplate="minmax(0, 2fr) minmax(0, 1fr) 150px 120px"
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
    <div>
      <!-- Focus default: warning/error show icon + reason; routine rows show calm date/context.
           Use mode="inline" on audit/reconciliation views where every state must be compared. -->
      <StatusText label={item.statusLabel} tone={item.tone} fallback={item.dateLabel} />
    </div>
    <span class="type-title type-num md:text-right">{item.formattedAmount}</span>
  {/snippet}
</DataGrid>
```

Use **Focus** (`StatusText` with `fallback`) by default on everyday browsing lists, omit `fallback` on monitoring screens where health is the main subject, use `mode="inline"` on audit/reconciliation tables, and group into a work queue only on dedicated approval/triage screens. Keep botanical `LandscapeBand`/`LandscapeMark` artwork, charts, and expressive motion intact — subtlety applies to status noise, not brand personality.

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

### 3.5 Phone-First Workflows (`FilterDrawer`, `Directory`, `ActionMenu`, `compactMobile`)

```svelte
<script lang="ts">
  import {
    ActionMenu,
    DataGrid,
    Directory,
    FilterBar,
    FilterDrawer,
    FilterPopover,
    PageHeader,
    SegmentedToggle,
    phone
  } from '@frc2064/ui';
  import { Download, Plus } from 'lucide-svelte';
</script>

<PageHeader title="Expenses" stat="$12,345 across 84 requests" compactMobile>
  {#snippet actions()}
    <button type="button" class="btn btn-filled">
      <Plus size={18} />
      <span>New request</span>
    </button>
    <ActionMenu
      label="More actions"
      items={[{ label: 'Export CSV', icon: Download, onclick: exportCsv }]}
    />
  {/snippet}
</PageHeader>

<SegmentedToggle {options} bind:value={tab} responsive ariaLabel="Section view" />

<FilterBar
  options={phone.current ? [] : statusFilters}
  bind:value={statusFilter}
  bind:search={query}
  showSearch
>
  {#snippet trailing()}
    {#if phone.current}
      <FilterDrawer
        {columns}
        defaultSort="date"
        bind:sortBy
        bind:sortDir
        activeCount={secondaryCount}
        count={rows.length}
        onclear={resetFilters}
      >
        {@render filterFields()}
      </FilterDrawer>
    {:else}
      <FilterPopover activeCount={secondaryCount} onclear={resetFilters}>
        {@render filterFields()}
      </FilterPopover>
    {/if}
  {/snippet}
</FilterBar>

<!-- Pass hideMobileSort={phone.current} when FilterDrawer owns sorting on phones. -->
<DataGrid {columns} {rows} rowKey={(r) => r.id} bind:sortBy bind:sortDir hideMobileSort={phone.current}>
  {#snippet row(item)}...{/snippet}
</DataGrid>

<!-- Card grid on desktop, expandable SegmentedList on phones from one markup block. -->
<Directory items={teams} itemKey={(t) => t.id} ariaLabel="Pit directory">
  {#snippet summary(team)}<p class="type-title">{team.name}</p>{/snippet}
  {#snippet details(team)}<p class="type-body-sm">{team.notes}</p>{/snippet}
</Directory>
```

Use `M3Drawer` with `mobileBottom` for bottom sheets on phones (`side="right"` on desktop), `M3Modal` with `hideDescriptionOnMobile` and `.form-actions` / `.form-actions-end` / `.form-actions-cancel` for narrow dialog footers, `NavItem.mobileLabel` / `NavItem.hideOnMobile` to tailor `BottomNav`, and `.mobile-action-bar` for sticky thumb-reach match/batch action docks.

### 3.6 Project identity and dashboard headings

**Naming convention:** Always name new FRC Team 2064 software projects after tropical plants or jungle flora (this UI library itself is **Heliconia**). Choose a distinct plant that isn't already taken by another team project, and pair it with its own botanical banner and circular mark in `@frc2064/ui`.

Keep `LandscapeMark` and the separate `TeamWordmark` in the `SiteHeader` brand snippet. Use the matching `LandscapeBand` for project introductions and sign-in pages, and `LandscapeScene` for directory cards. Each design depicts its namesake plant, with pines for Canopy. Keep tools, robots, cameras and other activity symbols out of the art.

On working dashboards, forms, queues and monitoring screens, skip the decorative banner. Start with a useful `PageHeader` and place actions alongside it. Promote the first section title when a separate dashboard heading would repeat the navigation. Preserve operational warnings and alerts.

```svelte
<script lang="ts">
  import { LandscapeMark, PageHeader, TeamWordmark } from '@frc2064/ui';
</script>

<a href="/" class="flex items-center gap-2">
  <LandscapeMark variant="kapok" />
  <TeamWordmark />
  <span class="type-title">Kapok</span>
</a>

<PageHeader title="Pit dashboard" stat="Competition schedule" compactMobile />
```

See **DESIGN.md §8** for plant pairs and icon export guidance. Verify the mark at 32px and check text and actions at phone and desktop widths.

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
5. **Mobile & Desktop:** Check `320px`, `390px`, and `1280px` — zero horizontal scroll, `BottomNav` replaces `SiteHeader` tabs below `md`, single markup block per list, dialogs/sheets respect `100dvh` and safe areas.
6. **Focus color discipline:** Exceptions (`warning`/`error`) stand out via `StatusText` icons; routine list rows avoid green/category pills; `#CD2030` appears only on the 2064 logo lockup; botanical landscapes and charts keep their expressive palette.
7. **Accessibility:** Visible keyboard focus rings, icon-only buttons carry `title` + `aria-label`, dialogs use `M3Modal` / `M3Drawer` (built-in focus trap + Escape).
8. **Typecheck & tests:** Run `npm run check` and `npm test`.

---

## 6. Public Marketing Websites (`@frc2064/ui/brand.css`)

For public-facing FRC 2064 sites (`2064.team`, `docs.2064.team`, outreach sites), layer `@frc2064/ui/brand.css` right after `@frc2064/ui/ui.css` and load `Roboto Flex` + `Roboto` (`@frc2064/ui/fonts-brand.css`):

- **Allowed in website mode:** Panther Red (`#CD2030`) on primary CTAs, active nav pills, and `.brand-rule` accents; **`Roboto Black Italic`** (`.brand-display`, `.brand-heading`, `.brand-title`) on display/section headings and robot names; subtle `.flair-iso` geometric isogrid pattern on hero, CTA, and footer bands; `.brand-marquee-window` / `.brand-marquee-track` scrolling sponsor rails; `.brand-logo-plate` theme-safe logo frames.
- **Still strictly enforced:** Zero `1px` card/list/header borders, zero card drop shadows, borderless tonal surfaces, sentence-case buttons & nav pills (no ALL-CAPS italic buttons), `Roboto Regular (400)` / `Medium (500)` for body and captions (never `300` Light on small UI copy), and Dark + Light parity.
