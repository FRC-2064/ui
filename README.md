# @frc2064/ui

Material 3 Expressive design system for FRC Team 2064's web apps: tokens,
motion, primitives, an app shell and a brand layer, shared so a button, a
modal, and a tab strip move and read identically wherever they appear.
Consumers are SvelteKit apps and the Astro `2064.team` site; every component
takes what it needs as a prop rather than reaching into a router or a store,
so it runs in both.

## Installation

```bash
npm install github:FRC-2064/ui#v0.1.2
```

Add exactly two lines to the app's own stylesheet:

```css
@import "tailwindcss";
@import "@frc2064/ui/ui.css";
```

`ui.css` carries its own `@source` directive, so Tailwind scans this
package's components and generates the utility classes their markup uses
with no further configuration required on the consumer's side.

## Fonts

The preferred path is a `<link>` pair in the consumer's own `<head>` -- it
lets the browser open the font connection before any CSS has even been
parsed, and it is what Cacao uses (`src/app.html`):

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wght@8..144,100..1000&family=Roboto:ital,wght@0,400;0,500;0,700;0,900;1,900&family=JetBrains+Mono:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
```

For less effort, `@frc2064/ui/fonts.css` ships the same three font families
as a single remote `@import url(...)`. **If you use it, it must be the
first import in your stylesheet.** CSS only honours a rule-producing
`@import` when it precedes every other rule, so this ordering:

```css
@import "tailwindcss";
@import "@frc2064/ui/ui.css";
@import "@frc2064/ui/fonts.css";
```

silently drops the font request -- Lightning CSS (the bundler behind
Tailwind v4 and Vite) emits `@import rules must precede all rules aside from
@charset and @layer statements` and drops the import, with no build error.
The app renders in fallback fonts and nothing tells you why. Put it first
instead:

```css
@import "@frc2064/ui/fonts.css";
@import "tailwindcss";
@import "@frc2064/ui/ui.css";
```

## Theme

`createTheme({ key })` returns a per-app theme store. Give it your own
`localStorage` key so two apps on one origin never collide:

```ts
import { createTheme } from '@frc2064/ui/theme';

const theme = createTheme({ key: 'ui_demo_theme' });
```

`theme.preference` is `'light' | 'dark' | 'system'`; `theme.resolved` is
`'light' | 'dark'`, resolving `'system'` against the OS. `theme.set(pref)`
and `theme.toggle()` write through to both `localStorage` and
`<html data-theme>`.

Hand the store to the two controls -- both take it as a prop rather than
importing a singleton, because the storage key belongs to the app, not the
library:

```svelte
<ThemeToggle {theme} />
<ThemePicker {theme} />
```

### Avoiding the flash of the wrong theme

Stamp `data-theme` before the app's own bundle loads, or the first paint
uses the default theme and then jumps once the store hydrates.
`prepaint(key)` returns the script text that does this.

**Astro** can emit it inline, since Astro evaluates the function at build
time:

```astro
<script is:inline set:html={prepaint('site_theme')}></script>
```

**SvelteKit's `app.html` is static and cannot call a function**, so a
SvelteKit app keeps a literal copy of the script `prepaint` generates. This
is the canonical form, copied verbatim from Cacao's own `src/app.html`
(replace `'cacao_theme_v1'` with whatever key you pass to `createTheme`):

```html
<script>
  // Apply the stored theme before first paint so the toggle never flashes.
  try {
    var t = localStorage.getItem('cacao_theme_v1');
    if (t === 'light' || t === 'dark') {
      document.documentElement.setAttribute('data-theme', t);
    }
  } catch (e) {}
</script>
```

**The two copies must be changed together.** The literal script exists only
because SvelteKit's `app.html` cannot call `prepaint`, but it must produce
exactly what `prepaint(key)` produces. If they drift -- the key changes in
`createTheme({ key })` but not in `app.html`, say -- the inline script paints
the stale key's theme (or nothing, if it no longer matches anything stored),
and the real store swaps it to the correct theme a moment after hydration:
the exact flash this script exists to prevent, just moved from "always" to
"only for whoever forgot."

## Shell

`SiteHeader` (desktop: a segmented strip with a brand slot and a right-hand
actions slot) and `BottomNav` (phone: a Material 3 nav bar) both take the
current route and item list as props. Neither can read a router itself --
`$app/state` does not exist inside an Astro island:

```svelte
<SiteHeader items={demoItems} pathname="/money">
  {#snippet brand()}<span class="t-display text-xl">2064</span>{/snippet}
  {#snippet actions()}<ThemeToggle {theme} />{/snippet}
</SiteHeader>
<BottomNav items={demoItems} pathname="/money" />
```

`items` is `NavItem[]` -- `{ href, label, icon?, badge? }`. `badge` is a
resolved count, not a key: what it counts (pending expenses, unread
messages) is the app's business, not the library's. `pathname` is
`page.url.pathname` in SvelteKit or `Astro.url.pathname` in Astro; both
components normalise trailing slashes on both sides before comparing, so the
same nav lights up correctly under either router.

## Building

The package publishes `dist/`, built by `svelte-package` (`npm run build`).
It is not committed -- `prepack` and `prepare` both run the build, so both a
tarball and a `github:` install produce it.

`tsconfig.json` pins `target` and `module` explicitly rather than
inheriting them. It extends `.svelte-kit/tsconfig.json`, which
`svelte-kit sync` generates and `.gitignore` excludes; npm builds a
`github:` dependency in a fresh clone where that file does not exist yet,
the `extends` quietly resolves to nothing, and tsc falls back to ES5 --
downlevelling `#private` fields into `__classPrivateFieldGet` helpers.
Pinning the target makes the output identical either way.

This is not optional polish. In dev, `vite-plugin-svelte` prebundles every
Svelte dependency and feeds any `.svelte.ts` it finds straight to
`svelte.compileModule`, whose parser is JavaScript-only. A library that ships
`theme.svelte.ts` as TypeScript source therefore breaks its consumer's dev
server on startup -- `Unexpected token` on the first `export type` -- while
`vite build`, which does not prebundle, succeeds and hides it. Shipping the
compiled `theme.svelte.js` is what makes the two agree.

Work is still done in `src/lib`; `dist/` is output. `npm run dev` serves the
demo app from source, and `npm run build:demo` builds that site.
