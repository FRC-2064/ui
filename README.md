# @frc2064/ui

Material 3 Expressive design system for FRC Team 2064's web apps: tokens,
motion, primitives, an app shell and a brand layer, shared so a button, a
modal, and a tab strip move and read identically wherever they appear.
Consumers are SvelteKit apps and the Astro `2064.team` site; every component
takes what it needs as a prop rather than reaching into a router or a store,
so it runs in both.

![The library in its light and dark themes, side by side](media/hero.png)

**[Browse the examples →](examples/)** — every component, with the code that
drew it.

## Install

```bash
npm install github:FRC-2064/ui#v0.1.2
```

`svelte`, `tailwindcss` and `lucide-svelte` are peer dependencies, so the app
supplies its own.

Add two lines to the app's stylesheet:

```css
@import "tailwindcss";
@import "@frc2064/ui/ui.css";
```

`ui.css` carries its own `@source` directive, so Tailwind scans this package
and generates the utility classes its components need — no further config.

## Fonts

Put this pair in the app's `<head>`. It opens the font connection before the
CSS that needs it has been parsed:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wght@8..144,100..1000&family=Roboto:ital,wght@0,400;0,500;0,700;0,900;1,900&family=JetBrains+Mono:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
```

`@frc2064/ui/fonts.css` ships the same three families as one `@import`, if
you would rather not touch the head. **It has to come first in the
stylesheet** — a rule-producing `@import` is only honoured before every other
rule, so putting it after `@import "tailwindcss"` makes Lightning CSS drop it
with no build error. The app then renders in fallback fonts and nothing says
why:

```css
@import "@frc2064/ui/fonts.css";   /* first, or not at all */
@import "tailwindcss";
@import "@frc2064/ui/ui.css";
```

## Theme

`createTheme({ key })` returns a per-app store. Give it your own
`localStorage` key so two apps on one origin cannot collide:

```ts
import { createTheme } from '@frc2064/ui/theme';

const theme = createTheme({ key: 'cacao_theme_v1' });
```

`theme.preference` is `'light' | 'dark' | 'system'`, `theme.resolved` is
`'light' | 'dark'` with `'system'` resolved against the OS, and `theme.set()`
/ `theme.toggle()` write through to both `localStorage` and
`<html data-theme>`. Hand the store to `ThemeToggle` or `ThemePicker` — see
[the theme example](examples/#theme-controls).

### Avoiding the flash of the wrong theme

`data-theme` has to be stamped before the app's bundle loads, or the first
paint uses the default theme and jumps once the store hydrates. Astro can
call `prepaint(key)` inline, because it runs the function at build time:

```astro
<script is:inline set:html={prepaint('site_theme')}></script>
```

SvelteKit's `app.html` is static and cannot call a function, so it keeps a
literal copy of what `prepaint` generates:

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

**Change that key and `createTheme`'s together.** If they drift, the inline
script paints the stale key's theme and the store corrects it after
hydration — the exact flash this exists to prevent, moved from "always" to
"only for whoever forgot."

## Brand assets

```svelte
<script>
  import wordmark from '@frc2064/ui/assets/wordmark.png';
</script>

<img src={wordmark} alt="Panther Project 2064" />
```

`@frc2064/ui/assets/favicon.svg` is the team mark, for `<link rel="icon">`.

## Helpers

```ts
import { initialsOf, isActive } from '@frc2064/ui';

initialsOf('Ada Lovelace');    // 'AL' — avatars, where there is no photo
initialsOf('Unnamed member');  // 'UM'
initialsOf('');                // '?'

isActive('/money/', '/money'); // true — trailing slashes normalised
```

`trackPill(container, indicator, onReady)` is the action behind the segmented
strip's sliding pill, exported for anything that needs the same behaviour.

## Contributing

Work happens in `src/lib`; `dist/` is built output. See
[CONTRIBUTING.md](CONTRIBUTING.md) for the build, the publishing rules, and
how to add an example.
