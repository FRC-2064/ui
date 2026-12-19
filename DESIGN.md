# `@frc2064/ui` Design System (`DESIGN.md`)

Canonical visual specification for **FRC Team 2064** web applications ([Cacao](https://finance.2064.team), **Banyan**, and future tools). Derived from **Google Health's Material 3 Expressive** design language.

---

## 1. Visual Philosophy

1. **Tonal layering, never borders or card shadows.** Structure comes from quiet surface contrast (`surface` canvas → `surface-container` cards → recessed `surface` inner wells) and tight spatial gaps (`3px` inside segmented groups, `10px–16px` between bento tiles). Cards, segmented lists, headers, and bottom navigation bars carry **zero `1px` borders** and **zero `box-shadow`**. Elevation shadows (`--elev-2`, `--elev-3`) are reserved exclusively for floating overlays (`Fab`, `M3Modal`, `M3Drawer`, `Toast`, `FilterPopover`).
2. **Expressive segmented lists over bordered tables.** Structured collections render as stacked tonal rows (`SegmentedList` / `SegmentedRow` / `DataGrid`) separated by a `3px` canvas gap, with `20px` outer corners on the first/last item and `4px` inner touching corners. Pressing, selecting, or expanding a row smoothly morphs its corners to `16px` via M3 Expressive spatial physics.
3. **Calm sentence-case hierarchy.** All UI copy uses **Google Sans Flex** in natural sentence case — never ALL-CAPS eyebrows, never heavy italic shouting, never monospace for everyday stats. Numbers stay crisp in Google Sans Flex with `tabular-nums` (`.type-num`); `JetBrains Mono` is strictly for code traces, git branches, repo slugs, model IDs, and JSON.
4. **Purposeful chromatic accents, neutral ground.** The canvas and containers stay cool-neutral graphite (dark) or cool daylight (light). Color carries meaning: cool blue for primary actions and active navigation, activity teal and analysis violet for category/goal meters, and rich filled semantic pills for status (`In range`, `Pending`, `Over limit`, `Code PR`).
5. **Panther Red is a crest, not a UI paint bucket.** `#CD2030` (`--color-brand-red`) appears **only** on the 2064 crest / wordmark lockup. Never apply it to buttons, chips, active tabs, or focus rings.

---

## 2. Color Tokens

### 2.1 Surface Nesting Ladder

| Role | Token | Dark | Light | Where It Lives |
|---|---|---|---|---|
| Canvas | `--color-surface` | `#131314` | `#F3F6FA` | Page background, recessed inner chart wells, neutral pills *inside* cards |
| Deep well | `--color-surface-container-lowest` | `#0E0F10` | `#E8EDF4` | `CodeBlock`, deep embedded chart beds |
| Subtle region | `--color-surface-container-low` | `#18191A` | `#F8FAFD` | Scrolled `SiteHeader`, Kanban columns, grouped background bands |
| **Default card** | `--color-surface-container` | `#1E1F20` | `#FFFFFF` | `Card`, `SegmentedRow`, `MetricTile`, `StatusTile`, `BottomNav`, `M3Modal` |
| Raised control | `--color-surface-container-high` | `#282A2C` | `#E9EEF6` | Hover state on cards/rows, filled inputs, meter tracks, neutral pills *on canvas*, `FilterPopover` |
| Highest track | `--color-surface-container-highest` | `#333537` | `#DDE3EA` | Inactive `Switch`/`Checkbox` tracks, circular tonal icon buttons, ring gauge tracks, scrollbars |

### 2.2 Ink, Primary & Semantic Roles

| Role | Dark Fill / Ink | Light Fill / Ink | Usage |
|---|---|---|---|
| Primary ink | `#E3E3E3` (`--color-on-surface`) | `#1F1F1F` | Headings, row titles, metric numerals |
| Secondary ink | `#C4C7C5` (`--color-on-surface-variant`) | `#444746` | Descriptions, column headers, metadata |
| Subtle ink | `#8E918F` (`--color-on-surface-subtle`) | `#747775` | Axis ticks, timestamps, placeholders |
| Primary (prominent) | `#A8C7FA` / `#062E6F` | `#0B57D0` / `#FFFFFF` | `.btn-filled`, `Fab`, `Switch` on-state, text links, focus rings |
| Primary container | `#004A77` / `#C2E7FF` | `#D3E3FD` / `#041E49` | `.btn-tonal`, active `SiteHeader` / `BottomNav` pill, active `FilterBar` chip |
| Success | `#00522C` / `#BEEFBB` (vivid `#54D071`) | `#C4EED0` / `#072711` (vivid `#146C2E`) | `In range`, `Cleared`, `Completed`, `Online`, `In shop` |
| Warning | `#5F4100` / `#FFDEA9` (vivid `#FFBA2B`) | `#FFDF9E` / `#261A00` (vivid `#B06000`) | `Fair`, `Pending review`, `Near cap`, `Below range`, `Needs mentor` |
| Error | `#8C1D18` / `#F9DEDC` (vivid `#F2B8B5`) | `#F9DEDC` / `#410E0B` (vivid `#B3261E`) | `Poor`, `Over limit`, `Paused`, `Rejected`, `.btn-danger` |
| Info | `#004D68` / `#BDE9FF` (vivid `#90BAFF`) | `#C2E7FF` / `#001D35` (vivid `#00639B`) | `Code PR`, `Light`, `Drafting`, `RingGauge` default |
| Teal (domain) | Track `#00504B` · Fill `#007B73` · Vivid `#43DCD0` | Track `#CBEAE7` · Fill `#98D9D2` · Vivid `#006A63` | `ProgressTile`, `CapsuleBarChart`, activity icon wells |
| Violet (domain) | Track `#5A2F90` · Fill `#8357BB` · Vivid `#D7BAFF` | Track `#E9DDFF` · Fill `#D0BCFF` · Vivid `#6750A4` | Secondary `ProgressTile`, `HeroBand` ambient backdrop |
| Brand lockup | `#CD2030` (`--color-brand-red`) | `#CD2030` | `.brand-mark` / 2064 crest only — never UI controls |

---

## 3. Typography

- **Primary family:** `Google Sans Flex` (`opsz` `6..144`, `wght` `300..700`, `ROND` `0..100`)
- **Code family:** `JetBrains Mono` (`400`, `500`, `600`) — code blocks, repo slugs, branch names, model IDs, JSON only
- **Roboto is removed** from the design system.

| Utility | Size / Line-Height | Weight | Roundness (`ROND`) | Role |
|---|---|---|---|---|
| `.type-metric-hero` | `40px / 44px` | `400` | `50` | Hero spend / ring totals |
| `.type-metric` | `28px / 34px` | `400` | `40` | `MetricTile` KPI figures |
| `.type-display` | `28px / 34px` | `500` | `35` | `PageHeader` titles |
| `.type-headline` | `20px / 26px` | `500` | `30` | `SectionHeader`, `M3Modal` / `M3Drawer` titles |
| `.type-title-lg` | `18px / 24px` | `500` | `0` | Featured card titles |
| `.type-title` | `15px / 22px` | `500` | `0` | `SegmentedRow` titles, card headings |
| `.type-body-lg` | `16px / 24px` | `400` | `0` | Lead descriptions |
| `.type-body` | `14px / 20px` | `400` | `0` | Body prose, inputs, table values |
| `.type-body-sm` | `12px / 17px` | `400` | `0` | Subtitles, metadata, helper copy |
| `.type-label` | `13px / 18px` | `500` | `0` | Labels, nav items, buttons |
| `.type-label-sm` | `11px / 16px` | `500` | `0` | Status pills, chart ticks, badges |
| `.type-num` | tabular-nums | — | — | Apply to **every** numeric metric, amount, date, or count |

---

## 4. Shape & Motion

### 4.1 Shape Scale

- `--shape-xs: 4px` — inner touching corners of `SegmentedRow`
- `--shape-s: 8px` — compact inputs, brand crest
- `--shape-m: 12px` — filled inputs, button press morph target
- `--shape-l: 16px` — `Fab` squircle, `Banner`, `CodeBlock`, `Toast`, active/expanded `SegmentedRow` morph target
- `--shape-card: 20px` — `Card`, `MetricTile`, `ProgressTile`, `SegmentedList` outer corners
- `--shape-xl: 28px` — `M3Modal`, `M3Drawer` inner edge, `HeroBand` sheet transition
- `--shape-full: 999px` — buttons, `StatusPill`, filter chips, `Switch`, `Avatar`, `RangeMeter` / `CapsuleBarChart` bars

### 4.2 Two-Family Motion Contract

- **Effects (`--dur-*-effects` + `--ease-*-effects`):** color, opacity, background tint. Resolves smoothly with **zero overshoot**.
- **Spatial (`--dur-*-spatial` + `--ease-*-spatial`):** position, size, sliding pills, corner-radius morphing (`4px → 16px` on rows, `999px → 12px` on buttons), modals/drawers entering. Overshoots slightly and springs back.
- **Asymmetric exits:** Overlays enter on a spatial spring and leave faster on `--ease-emphasized-accel` so dismissal feels immediate.
- **Data-viz load-in (`--dur-viz-enter: 750ms`, `--dur-viz-bar: 620ms`, `--ease-viz-enter: cubic-bezier(0.05, 0.7, 0.1, 1)`):** All six chart/meter primitives (`RingGauge`, `ProgressTile`, `RangeMeter`, `CapsuleBarChart`, `Sparkline`, `ProportionBar`) sweep smoothly from `0` to their value on viewport entry via `inView` — fast launch, silky settle, zero overshoot, calm static numerals. Pass `animate={false}` to opt out for static print/export views.
- **Reduced motion:** `@media (prefers-reduced-motion: reduce)` collapses all transitions and animations automatically, and `inView` reveals charts immediately on mount.

---

## 5. Component Selection Matrix

| When you need to show… | Use this component | Do NOT use |
|---|---|---|
| A list of records (expenses, deposits, grants, runs, repos, students, team info) | `SegmentedList` + `SegmentedRow`, or `DataGrid` when desktop column alignment + sorting helps | `<table class="data-table">`, `divide-y`, duplicate `md:hidden` + `md:block` tables |
| A row that reveals more details or an inline editor | `SegmentedRow` (`expandable`) or `DataGrid` (`detail` snippet) | Hidden `<tr colspan>` hacks |
| Single KPI + optional trend sparkline + status pill | `MetricTile` + `Sparkline` | Bordered/shadowed stat boxes |
| Progress toward a goal or quota as a hero/grid card | `ProgressTile` (horizontal fill) or `RingGauge` (circular hero) | Thin generic progress bar inside an outlined card |
| Value against a target/safe cap zone (student caps, budget headroom) | `RangeMeter` | Raw `<progress>` or plain text ratio |
| Daily/weekly volume counts or stacked activity (runs, spending) | `CapsuleBarChart` | Hand-rolled `<div>` bar divs inside bordered boxes |
| Compact 2-column status/directory grid (Discord/GitHub/Vertex health, categories) | `StatusTile` | Bordered key-value list with `border-bottom` dividers |
| Share of total across categories/repos | `ProportionBar` | Unstyled stacked divs |
| Status or category label | `StatusPill` (filled semantic pill) | Outlined chips or raw text |
| Boolean toggle (Enable repo, Allow Pro, Require approval, Pause) | `Switch` (immediate/policy toggle) or `Checkbox` (multi-select form) | Unstyled native checkboxes |
| Chronological / thematic separation in a feed | `WavyDivider` | `<hr>` or `border-t` lines |
| Prominent inline alert/notice | `Banner` | Ad-hoc colored `<div>`s |
| Modal form or inspect panel | `M3Modal` (focused task) / `M3Drawer` (contextual detail/filters) | Hand-rolled fixed overlays without focus trapping |

---

## 6. Layout Rhythm & Accessibility

- **Page container:** `max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8`, vertical section rhythm `space-y-6` (`24px`) between bands, `gap-2.5` to `gap-3` (`10px–12px`) inside bento grids, `3px` (`--seg-gap`) between segmented rows.
- **Responsive shell:** `SiteHeader` (`md+`) + `BottomNav` (`<md`) inside `.app-shell` (which adds bottom safe-area clearance automatically).
- **Touch targets:** `@media (pointer: coarse)` automatically lifts interactive controls to `40px–48px` minimum hit areas without inflating desktop density.
- **Keyboard & Focus:** Every interactive primitive ships `:focus-visible` `2px solid var(--color-primary)` rings; `M3Modal` and `M3Drawer` trap Tab focus, mark background siblings `inert`, close on `Escape`, and restore focus to the trigger element on close.

---

## 7. Dashboard Mode vs. Public Website Mode (`brand.css`)

`@frc2064/ui` serves two distinct surfaces of Team 2064 from one shared component library:

| Mode | Where Used | Stylesheets | Typography | Primary Accent | Surface Neutral |
|---|---|---|---|---|---|
| **Dashboard (default)** | Cacao, Banyan, internal ops tools | `@frc2064/ui/ui.css` | `Google Sans Flex` + `JetBrains Mono` | Cool Google Health Blue (`#A8C7FA` / `#0B57D0`); Panther Red on logo lockup only | Cool graphite (`#131314`) / cool daylight (`#F3F6FA`) |
| **Public Website (`brand.css`)** | `2064.team`, `docs.2064.team`, outreach sites | `@frc2064/ui/ui.css` **+** `@frc2064/ui/brand.css` | `Roboto Flex` + `Roboto` (`Roboto Black Italic` display/section headings) + `JetBrains Mono` | **Panther Red** (`#CD2030` fills, `#FF898E` dark accent ink, `#5C0E17`/`#FDE7EA` tonal containers) | Neutral charcoal (`#121213`, grounded in `#414143`) / crisp studio light (`#F4F4F6`) |

**Shared invariants in both modes:**
- Borderless M3 Expressive tonal elevation (zero `1px` card/list/header borders, zero card drop shadows).
- Same shape scale (`20px` cards, `28px` hero/modal/CTA bands, `999px` pill controls), spring motion, accessible focus trapping, and viewport load-in reveals.
- Website-only brand helpers shipped in `brand.css`: `.brand-display`, `.brand-heading`, `.brand-title`, `.brand-eyebrow`, `.brand-rule`, `.flair-iso` (embedded `#414143` geometric isogrid pattern), `.brand-hero-band`, `.brand-cta-band`, `.btn-on-dark`, `.btn-white`, `.btn-on-brand`, `.brand-marquee-window` / `.brand-marquee-track`, and `.brand-logo-plate`.

---

## 8. Botanical dashboard artwork

Pair an overview banner with a circular app mark. Draw the plant the app is named for. Keep Canopy’s original pines. Use a different silhouette for each plant so the marks remain recognizable without color. Keep equipment, interface symbols, lettering and metrics out of the drawing.

![Seven landscape banners paired with their circular marks](examples/landscapes/preview.png)

| `variant` | Distinguishing shape | Palette |
|---|---|---|
| `canopy` (default) | Layered pine forest and pointed peaks | Blue and deep teal |
| `cacao` | Ribbed cacao pods hanging from a leafy branch | Amber and cocoa |
| `bromeliad` | Arching rosette with a central flower spike | Violet and pink |
| `liana` | Twisting vine with alternating broad leaves | Jade and mint |
| `banyan` | Wide crown, branching trunk and aerial roots | Indigo and periwinkle |
| `kapok` | Tall umbrella crown and flared buttress roots | Rainforest green and honey |
| `rhizome` | Ginger shoot and branching underground stem | Terracotta, plum and gold |

### Composition

- Start with a 720 × 220 SVG. Use a soft sky, a round sun, a few flat layers of distant terrain and one clear foreground plant. Keep fine details sparse. Use the `--color-landscape-*` roles from `ui.css` for both themes.
- Place the main silhouette near the right edge, around x = 640. The artwork fades out toward the text and crops from the left in narrow containers. Keep the plant recognizable at 390px and 1280px and check longer titles and wrapped actions in both themes.
- Simplify the same plant for a square 512 × 512 SVG. Keep its defining shape inside the central circle and extend the sky and ground to every edge. Check the circular crop at 32px and the favicon at 16px. Use a stable palette in standalone icons so they also work outside the app.
- Keep the 2064 wordmark separate. Give the home link a clear accessible name. Leave `LandscapeMark` decorative beside visible text, or pass `alt` when it stands alone.

### Overview with a home link and an action

```svelte
<script lang="ts">
  import { LandscapeBand, LandscapeMark } from '@frc2064/ui';

  const variant = 'cacao';
</script>

<!-- Place this link in the SiteHeader brand snippet. -->
<a href="/dashboard" class="flex items-center gap-2">
  <LandscapeMark {variant} />
  <span class="type-title">Cacao</span>
</a>

<!-- Use as the page's h1. Actions wrap below the description. -->
<LandscapeBand {variant} title="Dashboard" description="Income and expenses">
  <div class="flex flex-wrap gap-2">
    <a href="/money" class="btn btn-tonal">View expenses</a>
  </div>
</LandscapeBand>
```

### A compact card without a second heading

```svelte
<script lang="ts">
  import { Card, LandscapeScene } from '@frc2064/ui';
</script>

<Card class="@container relative overflow-hidden">
  <LandscapeScene variant="liana" class="opacity-75" />
  <div class="relative">
    <p class="type-label">Match time</p>
    <p class="type-metric-hero type-num">1:42</p>
  </div>
</Card>
```

Use `@frc2064/ui/landscapes/<variant>.svg` for the favicon and as the source for manifest and home-screen icons. Keep the square source intact for operating-system masks. To add a plant, create its scene and icon in `src/lib/landscapes`, register both and the ambient tone in the landscape components, then add a gallery entry in `examples/landscapes/Example.svelte`.
