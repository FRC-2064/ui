# Working on @frc2064/ui

The easiest way to work on something in here is to find an [example](examples/README.md) that uses it. Say the dollar amounts in a list of expenses don't line up. You can reproduce that with the [Cacao example](examples/cacao-preview/Example.svelte) without having to set up Cacao or connect to a database.

From the root of this repo, run

```sh
npm ci
npm run dev
```

Open [the demo](http://localhost:5174) and make your changes in [src/lib](src/lib). If you're changing a component, try it in light and dark mode and at both phone and desktop widths. For the expense list, I'd also try a long vendor name and a dollar amount with a couple extra digits. A lot of spacing issues are easy to miss when all of the test data is about the same length.

Before submitting a change, run

```sh
npm run check
npm test
npm run build
```

`check` runs Svelte's type checker on the library and the examples. `test` runs Vitest. `build` packages the library in `dist/`. To build the demo itself, run `npm run build:demo`.

## Adding an example

The [demo page](src/routes/+page.svelte) imports the same Svelte files we use for the examples in the README. This is nice when we change a prop, since we get a type error in the example just like we would in an app.

1. Make an `examples/<name>/Example.svelte`. Import components from `$lib/index` in this repo. The [capture script](scripts/capture-examples.mjs) changes that to `@frc2064/ui` in the published snippet.
2. Add an entry to [examples/index.json](examples/index.json) where you want it to show up in the list. The `name` has to match the folder. Give it a `title`, a short `blurb` and a `capture` method from the table below.
3. Set `pageLevel` to `true` for things that live outside the list, like the fixed navigation. Set `needsTheme` to `true` if the example needs the demo's theme store. See [the theme example](examples/theme/Example.svelte) for how to default to a separate store when someone copies the code into their app.
4. Check the example on the demo page, regenerate the previews and include the updated images and generated README with your change.

| `capture` | What gets saved |
| --- | --- |
| `element` | A screenshot of the element with `data-shot="<name>"`. This works for most examples. |
| `gif-viz` | A recording of a chart as it comes into view. |
| `viewport-toast` | The whole viewport, since the toast sits outside the example. |
| `shell` | The desktop header at 1280px and the phone navigation at 390px in one image. |
| `gif-modal`, `gif-motion` | Recordings of the modal and drawer or of the list changing order. |
| `none` | Just the code. |

The script looks up `element` and `gif-viz` examples in the index. The toast, shell, modal and motion captures each have their own code in the script. If you're adding another interaction like those, you'll need to tell the script what to click.

## Updating the screenshots

Leave the demo running. You'll need ImageMagick (`magick`) and `ffmpeg` on your path. We leave Playwright out of the package dependencies since most people using the library won't be taking screenshots. If you don't already have it, run this in a second terminal in the repo.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/capture-examples.mjs
```

If the dev server picked a different port, set `ORIGIN` to the address Vite printed. You can also point the script at an existing Playwright module and Chromium executable.

```sh
PW_MODULE=/path/to/playwright-core/index.js CHROME_PATH=/path/to/chrome \
  node scripts/capture-examples.mjs
```

The script updates `examples/*/preview.*`, `media/hero.png` and [the examples README](examples/README.md). Changes made directly to that README will disappear the next time the script runs. Edit the example, the index or the introduction in the script.

## What ends up in the package

`prepare` and `prepack` both run `svelte-kit sync` and `svelte-package`. This lets us install from a Git tag or a release archive without checking `dist/` into Git. The package includes the assets, the README, the design guide, the agent instructions and the landscape preview used by the design guide. The rest of the examples, the tests, the demo styles and the scripts stay here. Run `npm pack --dry-run` to see the file list.

One issue you can run into is getting a successful production build and then getting an `Unexpected token` on the first `export type` when you start an app in dev mode. Vite can pass a dependency's `.svelte.ts` file to Svelte's JavaScript parser while prebundling. Check that the app is getting the compiled `dist/theme.svelte.js` file.

[tsconfig.json](tsconfig.json) sets `target` to `ES2022` and `module` to `ESNext` explicitly. That keeps the compiler from rewriting private fields as ES5 helpers if the generated SvelteKit config is missing in a fresh clone. The `include` list replaces the one in the generated config, so keep both `src/` and `examples/` in it.

The [team favicon](assets/favicon.svg) is a 256px PNG inside an SVG. The command for regenerating it is in a comment in the file. If we get a vector copy of the mark, replacing that file keeps the same import path for every app.

## Checking an app after a UI release

Apps pin a release archive in their own manifest and lockfile. Check the app's default branch and run `npm ls @frc2064/ui` in the frontend directory to confirm the installed version. Build the same target the site serves. A hosted demo can use `npm run build:demo` while the normal build goes into a local application or robot binary.

Check the deployment for the app's domain. Compare the JavaScript and CSS filenames in the live HTML with those in the intended build. If the site still points to an older archive, check the publish step for that demo. A successful library release or application test run alone does not publish a static demo.
