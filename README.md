# Heliconia (`@frc2064/ui`)

If you look at the list of expenses in Cacao and the list of runs in Banyan, there really isn't a whole lot that's different between the two. We want to be able to go through the list on a phone, see the cost of each item, and click on one to get more information. What changes is where we get that information and what we do with it.

Heliconia is the Svelte 5 component library (`@frc2064/ui`) we use for Team 2064's apps. We keep the parts we tend to write more than once here. A good example of this is [DataGrid](examples/data-grid/Example.svelte). It handles the layout and gives you the column and direction to sort by. Your app handles sorting the actual data.

![The demo in light and dark mode](media/hero.png)

## Trying it out

If you're working on the library itself, run these from the root of this repo and open [the demo](http://localhost:5174).

```sh
npm ci
npm run dev
```

The [examples](examples/README.md) have the code for each of the components on that page. I'd start with [Cacao](examples/cacao-preview/Example.svelte) if you're working on a list with filters, [Banyan](examples/banyan-preview/Example.svelte) if you're trying to graph something, or [Monstera](examples/mobile-scouting/Example.svelte) if you're building a phone-first workflow like scouting.

## Using it in an app

The app needs Svelte 5, Tailwind CSS 4 and `lucide-svelte`. You can check the exact peer dependency versions in [package.json](package.json). Pick the version you need from the [releases](https://github.com/FRC-2064/ui/releases). For example, this installs 1.5.0 with npm.

```sh
npm install https://github.com/FRC-2064/ui/releases/download/v1.5.0/frc2064-ui-1.5.0.tgz
```

You can also use `npm install github:FRC-2064/ui#v1.5.0` to build from that tag. To try the version in this checkout, run `npm pack` here and install the resulting `.tgz` in your app.

In the app's main stylesheet, put the font import first. If you already have Tailwind set up, you only need to import it once. The `@source` in `ui.css` tells Tailwind where to find our components in `node_modules`.

```css
@import "@frc2064/ui/fonts.css";
@import "tailwindcss";
@import "@frc2064/ui/ui.css";
```

Say we have a checklist of things to pack for a competition. If we want to show how much of it we've gotten through, we can get away with something like this.

```svelte
<script lang="ts">
  import { ProgressTile } from '@frc2064/ui';

  const packed = 12;
  const total = 16;
</script>

<ProgressTile
  label="Packing list"
  value={`${packed} of ${total} items`}
  percent={(packed / total) * 100}
/>
```

We pass in the text and the percentage separately. That way we can see that we're still missing four things without having to figure out what 75% of our packing list is.

### Fonts and the team website

Both of our font stylesheets use Google Fonts. If the app needs to work at an event without internet, leave out the font import and serve the fonts locally. For an online dashboard, you can also put these links in `<head>` in place of `fonts.css` so the browser can start the requests earlier.

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght,ROND@6..144,300..700,0..100&family=JetBrains+Mono:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
```

For `2064.team` and the public docs, we use Roboto Flex, Roboto and JetBrains Mono. Import `brand.css` last so Panther Red and charcoal apply to the same components we use in the dashboards.

```css
@import "@frc2064/ui/fonts-brand.css";
@import "tailwindcss";
@import "@frc2064/ui/ui.css";
@import "@frc2064/ui/brand.css";
```

### Light and dark mode

Give each app its own key and pass the same store to the theme controls throughout the app.

```svelte
<script lang="ts">
  import { ThemePicker } from '@frc2064/ui';
  import { createTheme } from '@frc2064/ui/theme';

  const theme = createTheme({ key: 'cacao_theme_v1' });
</script>

<ThemePicker {theme} />
```

If you pick dark mode on a computer that's set to light mode, you can end up with a white flash every time you refresh the page. The browser starts drawing the page before Svelte has a chance to read the setting. In SvelteKit, add this to the start of the `<head>` in `src/app.html` using the same key as above.

```html
<script>
  try {
    const theme = localStorage.getItem('cacao_theme_v1');
    if (theme === 'light' || theme === 'dark') {
      document.documentElement.setAttribute('data-theme', theme);
    }
  } catch {}
</script>
```

In Astro you can import `prepaint` from `@frc2064/ui` and use `<script is:inline set:html={prepaint('cacao_theme_v1')}></script>` in the head. Choosing System clears the saved preference and lets the stylesheet follow the device setting.

### Project artwork and dashboard headings

Name each Team 2064 project after a tropical plant or jungle flora. Use its circular `LandscapeMark` in the site header. Save the matching `LandscapeBand` for a project introduction or sign-in screen. The [gallery](DESIGN.md#8-project-naming-and-botanical-artwork) shows the available plants.

The example below works with v1.5.0. If you install the unreleased build from this checkout, you can use `TeamWordmark` in place of the image and its asset import.

On a working dashboard, use `PageHeader` for the first useful heading, a stat and any actions. If the first section already tells people where they are, use that heading as the page title.

```svelte
<script lang="ts">
  import { LandscapeMark, PageHeader } from '@frc2064/ui';
  import wordmark from '@frc2064/ui/assets/wordmark.png';
</script>

<!-- In the SiteHeader brand snippet -->
<a href="/" class="flex items-center gap-2">
  <LandscapeMark variant="cacao" />
  <img src={wordmark} alt="2064 Panther Project" class="h-7 w-auto" />
  <span class="type-title">Cacao</span>
</a>

<PageHeader title="Account balances" stat="Current balances across all seasons" compactMobile>
  {#snippet actions()}
    <a href="/money" class="btn btn-tonal">View expenses</a>
  {/snippet}
</PageHeader>
```

## Working on the library

- [Design guide](DESIGN.md) explains which components we use, how they fit together and what changes on the public site.
- [Contributing](CONTRIBUTING.md) covers testing, adding an example and building the package. The [exports](src/lib/index.ts) list the components and helpers.
- [Agent instructions](AGENTS.md) include Svelte examples. We ship these instructions and the design guide with the package. If your app uses a coding agent, add this line to the app's `AGENTS.md` or `CLAUDE.md`.

```markdown
Before creating or modifying any UI, read `node_modules/@frc2064/ui/AGENTS.md` and `node_modules/@frc2064/ui/DESIGN.md`.
```
