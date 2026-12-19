# Contributing

```bash
npm install
npm run dev      # the demo app on :5174 -- it renders every example
npm test         # vitest
npm run check    # svelte-check, including examples/
```

Work happens in `src/lib`. `dist/` is build output and is not committed.

## Adding an example

`examples/` is the documentation. Each example is a real component that the
demo app renders, so an example that stops compiling breaks `npm run dev` and
fails `npm run check` — it cannot quietly rot into describing an API that no
longer exists.

1. Create `examples/<name>/Example.svelte`. Import from `$lib`, not from
   `@frc2064/ui` — it has to compile inside this repo. The published snippet
   is rewritten to the `@frc2064/ui` specifier automatically.
2. Add an entry to `examples/index.json`. That file drives the order of both
   the demo page and `examples/README.md`:

   | field | meaning |
   | --- | --- |
   | `name` | the folder name |
   | `title`, `blurb` | heading and one-line description |
   | `capture` | how to photograph it (below) |
   | `pageLevel` | render outside the example list — for `position: fixed` things |
   | `needsTheme` | receive the demo page's shared theme store as a prop |

3. Regenerate the previews (below). Commit the new `preview.*` alongside the
   source.

`capture` is one of:

| value | what it does |
| --- | --- |
| `element` | screenshots `[data-shot="<name>"]` — the default for anything static |
| `viewport-toast` | viewport shot with the snackbar showing; it is `position: fixed` and not inside the example |
| `shell` | the header at 1280px over the nav bar at 390px, since each only exists at one width |
| `gif-modal`, `gif-motion` | records the transitions a still cannot show |
| `none` | code only, no image |

Two examples default their `theme` prop to a store of their own
(`let { theme = createTheme(...) } = $props()`). That is what you want when
copying the snippet into an app; inside the demo page they take the shared
store instead, so the toggles cannot disagree with each other.

## Regenerating the previews and the hero image

The images in `examples/*/preview.*` and `media/hero.png` are screenshots of
the demo app. Regenerate them when an example or a component's appearance
changes:

```bash
npm run dev                            # in one terminal
npx playwright@latest install chromium # once per machine
node scripts/capture-examples.mjs      # in another
```

It also rewrites `examples/README.md`, which is generated — edit the examples
or `index.json`, never that file.

Playwright is deliberately **not** a dependency: nobody installing
`@frc2064/ui` should be made to download a browser. ImageMagick and ffmpeg
also need to be on `PATH`. If you already have a chromium elsewhere:

```bash
PW_MODULE=/path/to/playwright-core CHROME_PATH=/path/to/chrome \
  node scripts/capture-examples.mjs
```

## The favicon

`assets/favicon.svg` wraps a 256px PNG in an SVG, because the official 2064
mark only exists as raster art — there has never been a vector original. The
`magick` command that regenerates it is a comment inside the file. If the
vector ever turns up, replacing that one file is the whole migration.

## Building and publishing

The package publishes `dist/`, built by `svelte-package` (`npm run build`).
It is not committed — `prepack` and `prepare` both run the build, so a
tarball and a `github:` install produce it alike. The package includes the
landscape gallery preview referenced by `DESIGN.md`. Other examples, media,
scripts and tests stay in the repository.

`tsconfig.json` pins `target` and `module` explicitly rather than inheriting
them. It extends `.svelte-kit/tsconfig.json`, which `svelte-kit sync`
generates and `.gitignore` excludes; npm builds a `github:` dependency in a
fresh clone where that file does not exist yet, the `extends` quietly
resolves to nothing, and tsc falls back to ES5 — downlevelling `#private`
fields into `__classPrivateFieldGet` helpers. Pinning the target makes the
output identical either way.

It also restates `include`, which the generated config would otherwise limit
to `src/**`. An extending tsconfig replaces `include` rather than adding to
it, so this is what puts `examples/` under `svelte-check`.

This is not optional polish. In dev, `vite-plugin-svelte` prebundles every
Svelte dependency and feeds any `.svelte.ts` it finds straight to
`svelte.compileModule`, whose parser is JavaScript-only. A library that ships
`theme.svelte.ts` as TypeScript source therefore breaks its consumer's dev
server on startup — `Unexpected token` on the first `export type` — while
`vite build`, which does not prebundle, succeeds and hides it. Shipping the
compiled `theme.svelte.js` is what makes the two agree.
