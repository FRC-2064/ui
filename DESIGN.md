# How we use Heliconia (`@frc2064/ui`)

## 1. Putting a page together

Take something as simple as looking up how much we spent on a motor in [Cacao](https://finance.2064.team). On a laptop we have more than enough room to show the item, the vendor, the category, the status of the order and the amount. On a phone, by the time we get to the amount we've run out of room.

We could write the whole thing twice. The issue with doing that is that any time we add something to one list we have to remember to do it to the other one as well. We use one `DataGrid` for both. Keep the item and the cost visible, put the vendor under the item and move the extra information into the expanded row. The [Cacao example](examples/cacao-preview/Example.svelte) shows how we put the filters and sorting together.

Our dashboards follow Google Health's take on Material 3 Expressive. There are a few things we do throughout the apps.

- Give the page and each card a slightly different background. Leave borders and shadows off cards, lists, headers and the bottom navigation. Save `--elev-2` and `--elev-3` for floating controls and overlays like `Fab`, `M3Modal`, `M3Drawer`, `Toast` and `FilterPopover`.
- Keep related rows close together. We use a 3px gap between rows, 10–12px between cards and 24px between sections. Skip the divider lines.
- Use sentence case for titles, labels and buttons. The amount should be just as easy to read as the name of the part. Keep the numbers in the same font as the rest of the page and use `.type-num` so the digits line up.
- Use blue for actions and active navigation, teal and violet for charts and goals, and keep the botanical banners and marks as the expressive visual anchor.
- Keep routine status in the space already used for a date or caption. Give a problem one colored icon and a short reason. Keep Panther Red on the team logo in dashboards. The public site has its own colors and type in section 7.

## 2. Colors

Say you're putting the date under an expense. Use `var(--color-on-surface-variant)` for the date. If you copy the gray from the light theme, it'll be hard to read as soon as somebody switches to dark mode. The hex values below are for checking the [stylesheet](src/lib/styles/ui.css). Use the variables in your app.

### Backgrounds

| Role | Token | Dark | Light | Where we use it |
|---|---|---|---|---|
| Canvas | `--color-surface` | `#131314` | `#F3F6FA` | Page background, recessed inner chart wells, neutral pills *inside* cards |
| Deep well | `--color-surface-container-lowest` | `#0E0F10` | `#E8EDF4` | `CodeBlock`, recessed charts |
| Subtle region | `--color-surface-container-low` | `#18191A` | `#F8FAFD` | Scrolled `SiteHeader`, Kanban columns, grouped background bands |
| **Default card** | `--color-surface-container` | `#1E1F20` | `#FFFFFF` | `Card`, `SegmentedRow`, `MetricTile`, `StatusTile`, `BottomNav`, `M3Modal` |
| Raised control | `--color-surface-container-high` | `#282A2C` | `#E9EEF6` | Hover state on cards/rows, filled inputs, meter tracks, neutral pills *on canvas*, `FilterPopover` |
| Highest track | `--color-surface-container-highest` | `#333537` | `#DDE3EA` | Inactive `Switch`/`Checkbox` tracks, circular tonal icon buttons, ring gauge tracks, scrollbars |

### Text, controls and status colors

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
| Teal | Track `#00504B` · Fill `#007B73` · Vivid `#43DCD0` | Track `#CBEAE7` · Fill `#98D9D2` · Vivid `#006A63` | `ProgressTile`, `CapsuleBarChart`, activity icon wells |
| Violet | Track `#5A2F90` · Fill `#8357BB` · Vivid `#D7BAFF` | Track `#E9DDFF` · Fill `#D0BCFF` · Vivid `#6750A4` | Secondary `ProgressTile`, `HeroBand` ambient backdrop |
| Team logo | `#CD2030` (`--color-brand-red`) | `#CD2030` | `.brand-mark` and the 2064 wordmark only |

---

## 3. Type

For dashboards we use Google Sans Flex with optical sizes 6–144, weights 300–700 and roundness 0–100. Keep headings in sentence case and skip italic or all-caps headings. Use JetBrains Mono at weights 400, 500 and 600 (`.type-mono`) for code, repository names, branches, model IDs and JSON.

| Utility | Size / Line-Height | Weight | Roundness (`ROND`) | Role |
|---|---|---|---|---|
| `.type-metric-hero` | `40px / 44px` | `400` | `50` | Totals and ring labels |
| `.type-metric` | `28px / 34px` | `400` | `40` | `MetricTile` values |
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

## 4. Corners and motion

The easiest place to see how the corner sizes work is a [segmented list](examples/segmented-list/Example.svelte). The top of the first row and the bottom of the last row have 20px corners. The sides facing each other have 4px corners. Press, select or expand a row and its corners round out to 16px.

- `--shape-xs: 4px` — inner touching corners of `SegmentedRow`
- `--shape-s: 8px` — compact inputs
- `--shape-m: 12px` — filled inputs, pressed buttons
- `--shape-l: 16px` — `Fab`, `Banner`, `CodeBlock`, `Toast`, active or expanded `SegmentedRow`
- `--shape-card: 20px` — `Card`, `MetricTile`, `ProgressTile`, `SegmentedList` outer corners
- `--shape-xl: 28px` — `M3Modal`, `M3Drawer` inner edge, `HeroBand` sheet transition
- `--shape-full: 999px` — buttons, `StatusPill`, filter chips, `Switch`, `Avatar`, `RangeMeter` / `CapsuleBarChart` bars

### What moves

Use the presets from `@frc2064/ui/motion` or the matching CSS variables.

- Color and opacity use `--dur-*-effects` and `--ease-*-effects`. Stop at the final color or opacity.
- Position, size and corner radius use `--dur-*-spatial` and `--ease-*-spatial`. These spring back a little at the end. A pressed button goes from a 999px radius to 12px. Overlays use a spring on the way in and a shorter `--ease-emphasized-accel` transition on the way out.
- If a gauge reads $32, you should be able to read $32 as soon as you scroll to it. Animate the fill and leave the number alone. `RingGauge`, `ProgressTile`, `RangeMeter`, `CapsuleBarChart`, `Sparkline` and `ProportionBar` already do this with `inView`. Use `animate={false}` for printing and exports.
- Chart timing uses `--dur-viz-enter` (750ms), `--dur-viz-bar` (620ms) and `--ease-viz-enter` (`cubic-bezier(0.05, 0.7, 0.1, 1)`). With reduced motion enabled, `inView` reveals charts immediately and the stylesheet shortens transitions and animations.

## 5. Picking a component

| What you're working on | What we use |
| --- | --- |
| A list of requests or runs | `SegmentedList` with a `SegmentedRow` for each record. Use `DataGrid` for aligned columns and sort controls. |
| A directory of contacts, sponsors, or pit robots | `Directory` — multi-column `Card` grid on desktop that collapses to an expandable `SegmentedList` on phones |
| Expanding a row to see a receipt or edit an item | `SegmentedRow` with `expandable` or the `detail` snippet on `DataGrid` |
| Current balance and how it's changed | `MetricTile` with an optional `Sparkline` and status |
| Progress toward a fundraising goal | `ProgressTile` for a horizontal fill or `RingGauge` for a circle |
| How close someone is to their monthly limit | `RangeMeter` with a target range |
| Runs per day, including stacked counts | `CapsuleBarChart` |
| Whether Discord, GitHub and Vertex are online | A two-column grid of `StatusTile` components |
| How much of the budget went to each category | `ProportionBar` |
| Status in a list, grid, or directory | `StatusText` — default **Focus** mode replaces routine statuses with dates/context and flags warnings/errors with one colored icon + short reason; use `mode="inline"` on audit/comparison views |
| A blocker in a focused view | Use a filled `StatusPill` sparingly for a state like “Transfer blocked”. Use `StatusText` for routine detail. |
| Enabling a repository or choosing several items | `Switch` for a setting that takes effect immediately or `Checkbox` for a form |
| Separating days in an activity feed | `WavyDivider` |
| A message that needs to stay on the page | `Banner` |
| A form or a panel of filters | `M3Modal` for one task, `M3Drawer` (with `mobileBottom` for a phone sheet) for details, `FilterPopover` on desktop, or `FilterDrawer` on phones |
| Overflow row or header actions on a phone | `ActionMenu` (`⋯` icon trigger with keyboard navigation and viewport clamping) |

### Showing status without visual clutter (Focus default)

A total labeled “Across 2 accounts” already explains its scope. Adding an “All accounts” badge costs a line and makes the card look actionable. If one bank goes offline, the same space can say “Partial total · Bank excluded”. Try the [bank outage example](examples/chips/Example.svelte).

- **Metrics** use one wrapping caption below the number, before any chart. With no `note`, `MetricTile` shows the `status` as text. With a note, routine colored states such as “Live synced” remain available to screen readers and on hover. Neutral metadata such as a verification date stays visible alongside the note. A warning or error leads with one icon and the reason, followed by any distinct note. Put essential facts like battery duration and predicted points in the note when upgrading.
- **Service health and ranges** keep the actual state visible. `StatusTile` uses a quiet service icon and `RangeMeter` keeps the colored fill. Only the exception icon draws attention to the status. Use `StatusText wrap` for longer captions and the default truncation in dense rows.
- **Counts** describe quantity. Use plain numbers beside tabs and filters. A bottom navigation count has a neutral backing for legibility over the icon. Keep the selected control easy to recognize.
- **Focus (default for browsing lists and dashboards):** Keep identity and the primary value fixed. Use `StatusText` with `fallback` so routine rows show calm metadata (like a date, match number, or short context) while exceptions (`warning`, `error`) swap that slot for a colored icon and short reason (`Missing receipt`, `Pending review`, `Sync failed`). Always expose the exact state inside the expanded row or detail view (and via `.sr-only` when `fallback` is shown). Never hide failures, stale/unknown data, or safety/offline warnings.
- **Monitoring screens:** Where health is the main question (for example service status in Canopy), omit `fallback` on `StatusText` so healthy items still read explicitly (`Online`, `Synced`) in calm secondary text while only degraded or failed services carry strong color.
- **Inline (`mode="inline"` on `StatusText`):** Use on audit or reconciliation screens where people compare every state at a glance. Color moves to small icons rather than heavy pills.
- **Queue (grouped by next step):** Use only on dedicated approval or triage queues where clearing work is the entire task, keeping chronological order inside browsing lists and keeping folded records searchable.
- **Reserve `StatusPill` for blockers.** In details, give the reader the exact status and the next step. Skip pills for dates, sources, categories, versions and healthy services. State a fact once, even when there is room for a count, a label and an action.
- **Calm reactive feedback:** Confirm user actions immediately and return focus to the affected record or next valid target. Avoid flashing transient banners for fast background syncs; surface real failures and stale data promptly.

### A couple of things that tend to come up with DataGrid

Each row is its own CSS grid. If you give the last column a width of `auto`, “Edit” takes up less room than “Edit request” and all the other columns move over. Use fixed widths or `minmax(0, Nfr)` tracks. For example, `gridTemplate="minmax(0, 2fr) minmax(0, 1fr) 172px"` reserves 172px for actions in every row. Use one responsive list for the data and leave out raw HTML tables.

Setting `sortable: true` gives you the controls. Bind `sortBy` and `sortDir` or handle `onsort`, then pass the sorted array back as `rows`. For amounts, sort the numbers before you format them. Otherwise you can end up with $100 listed before $20.

## 6. Checking the layout

Start with `max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8` on the page container. Use `space-y-6` between sections and `gap-2.5` or `gap-3` in a grid. The segmented list already sets `--seg-gap`.

1. Try the page at 320px, 390px and 1280px in both themes. Below `md`, `BottomNav` takes over for the tabs in `SiteHeader` (use `mobileLabel` or `hideOnMobile` on `NavItem` when a desktop tab needs a shorter phone label or belongs in the header). Wrap the page in `.app-shell` so the last item clears the navigation and the phone's safe area. Check that a long title doesn't make the whole page scroll sideways.
2. Reach for the built-in mobile adaptations instead of writing one-off phone CSS in each app:
   - **`PageHeader` with `compactMobile`** tightens spacing and switches to `.type-headline` below `768px`, keeping the title and actions on one row and hiding long prose descriptions while leaving the desktop header unchanged.
   - **`phone` / `narrowPhone` / `coarsePointer` (`@frc2064/ui/viewport`)** give Svelte 5 reactive media queries aligned with the `768px` breakpoint when DOM structure changes (for example swapping `FilterPopover` for `FilterDrawer`). Prefer CSS for layout-only changes.
   - **`FilterDrawer` + `DataGrid` `hideMobileSort`** fold sorting and secondary filters into a bottom-sheet drawer on phones with an active change count and `Show N results` CTA. Use `FilterBar` with `mobileOptions="scroll"` or `mobileOptions="select"` when a single chip row needs to stay compact on narrow screens.
   - **`Directory`** renders a borderless `Card` grid on desktop and collapses to an expandable `SegmentedList` on phones from one set of `summary` and `details` snippets.
   - **`SegmentedToggle` with `responsive`** (or `.segmented-tabs`) stretches view tabs across the phone width and drops icons below `545px` when three or more tabs are shown.
   - **`ActionMenu`** folds secondary header or row buttons into a clamped `⋯` menu.
   - **`M3Drawer` with `mobileBottom` (or `side="bottom"`)**, **`M3Modal` with `hideDescriptionOnMobile` and `.form-actions`**, and **`.mobile-action-bar`** handle `100dvh`, `overscroll-behavior: contain`, and `env(safe-area-inset-*)` automatically. See the [Monstera mobile scouting preview](examples/mobile-scouting/Example.svelte) for a full phone-first workflow.
3. Check the sizes of the controls on a touchscreen. The coarse pointer rules in `ui.css` make regular buttons 46px high, icon buttons 48px square, keep inputs at `>= 16px` to prevent iOS focus zoom, and apply `touch-action: manipulation` to remove double-tap delay. Small buttons are 38px high and small icon buttons are 40px square.
4. Tab through the page. Keep the 2px `var(--color-primary)` focus outline visible and give icon-only buttons both a `title` and an `aria-label`. Use `lucide-svelte` for icons.
5. Open a modal or drawer. Tab and Shift+Tab should stay inside it. The focus action makes sibling containers under the body inert. Escape calls `onclose`, so make sure the handler actually closes the panel. Check that focus returns to the control you opened it with.

---

## 7. Dashboard Mode vs. Public Website Mode (`brand.css`)

If you're working on Cacao or Banyan, use `ui.css` with Google Sans Flex and JetBrains Mono. The blue used for actions is `#A8C7FA` in dark mode and `#0B57D0` in light mode. The background is `#131314` or `#F3F6FA`.

For `2064.team`, `docs.2064.team` and outreach sites, load [brand.css](src/lib/styles/brand.css) after `ui.css` and use `fonts-brand.css` for the fonts. See the [import order](README.md#fonts-and-the-team-website). We keep the same spacing, corners, motion, focus behavior and borderless cards. A few things change on the website.

- Panther Red (`#CD2030`) goes on primary actions and accents. Use `#FF898E` for accent text in dark mode through `--color-brand-accent-text`. The primary containers are `#5C0E17` and `#FDE7EA`. The backgrounds are `#121213` and `#F4F4F6`, with charcoal (`#414143`) in the branding.
- Use Roboto Black Italic for display headings, section headings and robot names with `.brand-display`, `.brand-heading` and `.brand-title`. Use regular or medium Roboto (400 or 500) for body copy and captions. Keep navigation and buttons in sentence case. The font stylesheet also loads Roboto Flex and JetBrains Mono.
- Use `.brand-eyebrow` and `.brand-rule` for section labels and accents. Keep the `.flair-iso` pattern subtle on `.brand-hero-band`, `.brand-cta-band` and footer backgrounds. The button styles for these areas are `.btn-on-dark`, `.btn-white` and `.btn-on-brand`.
- For a row of sponsors, use `.brand-marquee-window` and `.brand-marquee-track`. Check the logos on a `.brand-logo-plate` in both themes. A black logo with a transparent background can look fine on a light page and disappear on a dark one.

---

## 8. Project naming and botanical artwork

**Team naming convention:** Always name FRC Team 2064 software projects after tropical plants or jungle flora (for example, Heliconia for this UI library, Cacao for finance, Bromeliad for robot recording, Kapok for pit operations, Monstera for scouting, Liana for controls, and Banyan for agent reviews). Pick a plant not already used by another team project.

You should be able to tell which app you're opening from the shape of the plant, even if you take the color out of the icon. We use the plant the app is named after for both the banner and the icon, with pines for Canopy. Leave the robot, tools, text and numbers out of the drawing.

![Eight landscape banners paired with their circular marks](examples/landscapes/preview.png)

| `variant` | Distinguishing shape | Palette |
|---|---|---|
| `heliconia` | Upright stacked lobster-claw bracts and broad paddle leaves | Coral crimson, gold and deep emerald |
| `canopy` (default) | Layered pine forest and pointed peaks | Blue and deep teal |
| `cacao` | Ribbed cacao pods hanging from a leafy branch | Amber and cocoa |
| `bromeliad` | Arching rosette with a central flower spike | Violet and pink |
| `liana` | Twisting vine with alternating broad leaves | Jade and mint |
| `banyan` | Wide crown, branching trunk and aerial roots | Indigo and periwinkle |
| `kapok` | Tall umbrella crown and flared buttress roots | Rainforest green and honey |
| `monstera` | Heart-shaped split leaf with interior openings | Lime and deep forest green |

### Composition

- Start with a 720 × 220 SVG. Use a soft sky, a round sun, a few flat layers of distant terrain and one clear foreground plant. Keep fine details sparse. Use the `--color-landscape-*` roles from `ui.css` for both themes.
- Place the main silhouette near the right edge, around x = 640. The artwork fades out toward the text and crops from the left in narrow containers. Keep the plant recognizable at 390px and 1280px and check longer titles and wrapped actions in both themes.
- Simplify the same plant for a square 512 × 512 SVG. Keep its defining shape inside the central circle and extend the sky and ground to every edge. Check the circular crop at 32px and the favicon at 16px. Use a stable palette in standalone icons so they also work outside the app.
- Keep the 2064 wordmark separate. Use `TeamWordmark` for the official Panther Project artwork. Its default alt text includes the team number. Use `.type-num` alone for dynamic team numbers.
- The default `LandscapeMark` is 32px across. Set `size` to change it. Leave `alt` empty beside the app name or supply it when the mark stands alone.

### Where the artwork belongs

- Use `LandscapeBand` on a project introduction or sign-in screen. It supplies the page’s `h1`. In a project directory, put `LandscapeScene` behind the project card.
- On dashboards, forms, queues and monitoring screens, keep the circular mark in the site header. Lead with the first useful heading and controls. Use `PageHeader` with `compactMobile` and put essential context in `stat`, which stays visible on phones.
- If navigation already identifies the dashboard, promote the first section heading to the page’s `h1`. In Cacao, “Account balances” leads straight into the totals. The season picker sits beside “Income and expenses” because it only filters that section.
- Keep operational `Banner` messages for warnings, errors and other information that needs attention.

### Dashboard with a home link and an action

```svelte
<script lang="ts">
  import { LandscapeMark, PageHeader, TeamWordmark } from '@frc2064/ui';

  const variant = 'cacao';
</script>

<!-- Place this link in the SiteHeader brand snippet. -->
<a href="/dashboard" class="flex items-center gap-2">
  <LandscapeMark {variant} />
  <TeamWordmark />
  <span class="type-title">Cacao</span>
</a>

<PageHeader title="Account balances" stat="Current balances across all seasons" compactMobile>
  {#snippet actions()}
    <a href="/money" class="btn btn-tonal">View expenses</a>
  {/snippet}
</PageHeader>
```

### Project introduction

```svelte
<script lang="ts">
  import { LandscapeBand } from '@frc2064/ui';
</script>

<LandscapeBand variant="cacao" title="Cacao" description="Team finances and grants" />
```

Use `@frc2064/ui/landscapes/<variant>.svg` for the favicon and as the source for manifest and home-screen icons. Keep the square source intact for operating-system masks. To add a plant, create its scene and icon in `src/lib/landscapes`, register both and the ambient tone in the landscape components, then add a gallery entry in `examples/landscapes/Example.svelte`.
