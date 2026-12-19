# @frc2064/ui

Google Health-inspired **Material 3 Expressive** design system and Svelte 5 component library for FRC Team 2064's web apps (**Cacao**, **Banyan**, and future tools): borderless tonal surfaces, expressive segmented lists, Google Sans Flex typography, spring motion, and SVG data-visualization primitives.

![The library in its light and dark themes, side by side](media/hero.png)

- **[Design System Spec (`DESIGN.md`)](DESIGN.md)** — palette tokens, typography, shape/motion rules, and component selection matrix.
- **[Agent Playbook (`AGENTS.md`)](AGENTS.md)** — strict rules and copy-paste Svelte 5 recipes for AI coding agents working in any 2064 app.
- **[Browse the Examples →](examples/)** — every component, plus full Cacao and Banyan composite previews, rendered from source.

## Install

Install from a GitHub release tarball (works in both `npm` and `bun` with no build step required):

```bash
npm install https://github.com/FRC-2064/ui/releases/download/v1.3.0/frc2064-ui-1.3.0.tgz
# or via git specifier (npm):
npm install github:FRC-2064/ui#v1.3.0
```

`svelte`, `tailwindcss` (v4), and `lucide-svelte` are peer dependencies supplied by the consuming app.

Add two lines to the app's stylesheet:

```css
@import "tailwindcss";
@import "@frc2064/ui/ui.css";
```

`ui.css` carries its own `@source` directive so Tailwind v4 scans this package automatically.

### Public Marketing Websites (`2064.team`)

For public-facing Team 2064 sites that pair the borderless M3 Expressive surface system with the official **Panther Red (`#CD2030`) + Charcoal (`#414143`) + Roboto** brand identity (including `.flair-iso` isogrid texture and `.brand-marquee-*` sponsor rails), layer `brand.css` right after `ui.css`:

```css
@import "tailwindcss";
@import "@frc2064/ui/ui.css";
@import "@frc2064/ui/brand.css";
```

And load `Roboto Flex` + `Roboto` + `JetBrains Mono` via `<link>` or `@import "@frc2064/ui/fonts-brand.css";`.

## Fonts

Place this in the app's `<head>` so **Google Sans Flex** and **JetBrains Mono** preconnect before CSS parses:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght,ROND@6..144,300..700,0..100&family=JetBrains+Mono:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
```

Or import `@frc2064/ui/fonts.css` as the **very first line** of your main stylesheet (before `@import "tailwindcss";`).

## Theme

`createTheme({ key })` returns a per-app reactive store backed by `localStorage` and `<html data-theme>`:

```ts
import { createTheme } from '@frc2064/ui/theme';

const theme = createTheme({ key: 'cacao_theme_v1' });
```

Prevent first-paint flash by running `prepaint(key)` (or its inline equivalent in SvelteKit's `app.html`) in `<head>` with the exact same `key`.

## Component Overview

- **Surfaces & Structure:** `Card`, `HeroBand`, `LandscapeBand`, `LandscapeScene`, `LandscapeMark`, `PageHeader`, `SectionHeader`, `WavyDivider`, `EmptyState`, `SiteHeader`, `BottomNav`, `ScrollToTop`
- **Lists & Filtering:** `SegmentedList`, `SegmentedRow`, `DataGrid`, `FilterBar`, `FilterPopover`, `SegmentedToggle`
- **Metrics & Data-Viz:** `MetricTile`, `ProgressTile`, `RingGauge`, `RangeMeter`, `CapsuleBarChart`, `Sparkline`, `StatusTile`, `ProportionBar`
- **Controls & Forms:** `M3Input`, `M3Select`, `M3Textarea`, `Switch`, `Checkbox`, `Fab`, `ThemeToggle`, `ThemePicker`
- **Feedback & Overlays:** `StatusPill`, `Banner`, `Avatar`, `CodeBlock`, `M3Modal`, `M3Drawer`, `Toast`

## Dashboard landscapes

Use the same `variant` on the header mark and the overview band. Choose `canopy` (default), `cacao`, `bromeliad`, `liana`, `banyan`, `kapok`, or `rhizome`. See [the plant gallery and drawing guidelines](DESIGN.md#8-botanical-dashboard-artwork) for examples.

```svelte
<script lang="ts">
  import { LandscapeBand, LandscapeMark } from '@frc2064/ui';
</script>

<a href="/" class="flex items-center gap-2">
  <LandscapeMark variant="cacao" />
  <span class="type-title">Cacao</span>
</a>

<LandscapeBand variant="cacao" title="Dashboard" description="Season finances">
  <a href="/money" class="btn btn-tonal">View expenses</a>
</LandscapeBand>
```

`LandscapeBand` provides the page heading and accepts optional actions as children. Its illustration adapts to the width of the band and the active theme. `LandscapeMark` crops the app icon to a circle, defaults to 32px, and accepts `size` and `alt`. Supply `alt` when the mark is the only label. For artwork alone, place `<LandscapeScene variant="liana" />` in a `relative @container overflow-hidden` card with its content positioned above it. The square originals are available for favicons and install icons at `@frc2064/ui/landscapes/<variant>.svg`.

## Using `AGENTS.md` in Consumer Repos

`@frc2064/ui` ships `AGENTS.md` and `DESIGN.md` inside the published package (`@frc2064/ui/AGENTS.md`). Add a one-line pointer in your app's `AGENTS.md` / `CLAUDE.md` so coding agents automatically follow the system:

```markdown
Before creating or modifying any UI, read `node_modules/@frc2064/ui/AGENTS.md` and `node_modules/@frc2064/ui/DESIGN.md`.
```

## Contributing

Work happens in `src/lib`; `dist/` is built output. See [CONTRIBUTING.md](CONTRIBUTING.md) for dev commands, tests, and example screenshot generation.
