// Photographs every example in examples/ and rewrites examples/README.md.
//
// The demo app renders the same files, so a preview is a screenshot of the
// component the source next to it declares -- they cannot drift apart.
//
//   npm run dev                            # serves :5174
//   npx playwright@latest install chromium
//   node scripts/capture-examples.mjs
//
// Needs ImageMagick and ffmpeg on PATH. Playwright is deliberately not a
// dependency of this package: nobody installing @frc2064/ui should be made to
// download a browser. See CONTRIBUTING.md.

import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = process.env.ORIGIN ?? 'http://localhost:5174';
const THEME_KEY = 'ui_demo_theme';

const pw = await import(process.env.PW_MODULE ?? 'playwright');
const { chromium } = pw.chromium ? pw : pw.default;

const index = JSON.parse(await readFile(join(root, 'examples/index.json'), 'utf8'));
const tmp = await mkdtemp(join(tmpdir(), 'ui-capture-'));
const magick = (...args) => execFileSync('magick', args, { stdio: 'inherit' });
const ffmpeg = (...args) =>
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });

/** Stamps the theme before any app code runs, the way prepaint does. */
const themeInit = (theme) => `
  try {
    localStorage.setItem('${THEME_KEY}', '${theme}');
    document.documentElement.setAttribute('data-theme', '${theme}');
  } catch (e) {}
`;

async function open(browser, { theme = 'light', width, height, scale = 2, video = false }) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: video ? 1 : scale,
    colorScheme: theme,
    ...(video ? { recordVideo: { dir: tmp, size: { width, height } } } : {})
  });
  await context.addInitScript(themeInit(theme));
  const page = await context.newPage();
  await page.goto(ORIGIN, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle');
  // Remote fonts land after first paint; capturing before they do shows
  // fallbacks, which makes every preview subtly wrong.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  return { context, page };
}

/**
 * webm -> gif, two-pass so the brand red survives quantisation. `startAt`
 * drops the opening second, which is page load and scrolling rather than the
 * transition the preview is about.
 */
function toGif(webm, out, { fps = 12, width = 720, startAt = 1 } = {}) {
  const filter = `fps=${fps},scale=${width}:-1:flags=lanczos`;
  const palette = join(tmp, 'palette.png');
  const seek = ['-ss', String(startAt)];
  ffmpeg(...seek, '-i', webm, '-vf', `${filter},palettegen=stats_mode=diff`, '-f', 'image2', palette);
  ffmpeg(
    ...seek, '-i', webm, '-i', palette,
    '-lavfi', `${filter}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle`,
    out
  );
}

/** Page chrome is context in the hero, but noise in a single-example preview. */
const HIDE_CHROME = '.site-header, .bottom-nav, .scroll-top-fab { display: none !important; }';

/** Instant, not smooth: a smooth scroll would be recorded. */
const anchor = (page, name) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 16);
  }, `[data-shot="${name}"]`);

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const preview = (name, ext = 'png') => join(root, 'examples', name, `preview.${ext}`);

// --- one screenshot per plain example -----------------------------------
{
  const { context, page } = await open(browser, { theme: 'dark', width: 980, height: 1000 });
  await page.addStyleTag({ content: HIDE_CHROME });
  for (const example of index.examples.filter((e) => e.capture === 'element')) {
    const el = page.locator(`[data-shot="${example.name}"]`);
    await el.scrollIntoViewIfNeeded();
    // Wait past the 750ms chart load-in sweep so static previews show settled values.
    await page.waitForTimeout(950);
    await el.screenshot({ path: preview(example.name), animations: 'disabled' });
    console.log(`${example.name}: preview.png`);
  }
  await context.close();
}

// --- gif-viz: data-visualization load-in sweeps -------------------------
for (const example of index.examples.filter((e) => e.capture === 'gif-viz')) {
  const height = example.name === 'metrics' ? 680 : 480;
  const { context, page } = await open(browser, {
    theme: 'dark',
    width: 1120,
    height,
    video: true
  });
  await page.addStyleTag({ content: HIDE_CHROME });
  await anchor(page, example.name);
  await page.waitForTimeout(1150);
  const btn = page.locator(`[data-shot="${example.name}"]`).getByRole('button', {
    name: 'Replay load-in'
  });
  await btn.click();
  await page.waitForTimeout(1600);
  await btn.click();
  await page.waitForTimeout(1600);
  const video = page.video();
  await context.close();
  toGif(await video.path(), preview(example.name, 'gif'), { fps: 20, width: 920, startAt: 1.2 });
  console.log(`${example.name}: preview.gif`);
}

// --- toasts: the snackbar is fixed to the viewport, not to the example ---
// So this one is a viewport shot rather than an element shot, with the page
// chrome hidden -- otherwise the preview is mostly header and nav bar.
{
  const { context, page } = await open(browser, { width: 720, height: 300 });
  await page.addStyleTag({ content: HIDE_CHROME });
  await anchor(page, 'toasts');
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'Success' }).click();
  await page.waitForTimeout(700); // past the fly-in, well short of the 4s dismiss
  await page.screenshot({ path: preview('toasts') });
  await context.close();
  console.log('toasts: preview.png');
}

// --- shell: the header is desktop-only, the nav bar is phone-only -------
{
  const shots = [];
  for (const [width, target] of [[1280, 'header.site-header'], [390, 'nav.bottom-nav']]) {
    const { context, page } = await open(browser, { width, height: 700 });
    const out = join(tmp, `shell-${width}.png`);
    await page.locator(target).first().screenshot({ path: out, animations: 'disabled' });
    await context.close();
    shots.push(out);
  }
  const bg = execFileSync('magick', [shots[0], '-format', '%[pixel:p{4,4}]', 'info:'], {
    encoding: 'utf8'
  });
  magick(
    '-background', bg, shots[0], '(', '-size', '1x48', `xc:${bg}`, ')', shots[1],
    '-gravity', 'center', '-append', '-bordercolor', bg, '-border', '32',
    '-resize', '1400x', '-strip', preview('shell')
  );
  console.log('shell: preview.png');
}

// --- modal and drawer: a still cannot show a transition -----------------
{
  const { context, page } = await open(browser, { width: 760, height: 520, theme: 'dark', video: true });
  await page.addStyleTag({ content: HIDE_CHROME });
  await anchor(page, 'modal-drawer');
  await page.waitForTimeout(1200);
  for (const name of ['Modal', 'Drawer']) {
    await page.getByRole('button', { name, exact: true }).click();
    await page.waitForTimeout(1500);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
  }
  const video = page.video();
  await context.close();
  toGif(await video.path(), preview('modal-drawer', 'gif'));
  console.log('modal-drawer: preview.gif');
}

// --- motion: the list transitions ---------------------------------------
{
  const { context, page } = await open(browser, { width: 720, height: 430, video: true });
  await page.addStyleTag({ content: HIDE_CHROME });
  await anchor(page, 'motion');
  await page.waitForTimeout(1200);
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Shuffle' }).click();
    await page.waitForTimeout(1100);
  }
  await page.getByRole('button', { name: 'Remove' }).click();
  await page.waitForTimeout(1400);
  const video = page.video();
  await context.close();
  toGif(await video.path(), preview('motion', 'gif'));
  console.log('motion: preview.gif');
}

// --- hero: the top of the page in both themes, side by side -------------
{
  const halves = [];
  let cut = 0;
  for (const theme of ['light', 'dark']) {
    const { context, page } = await open(browser, { theme, width: 1040, height: 1000 });
    // Keep desktop SiteHeader visible, hide mobile bottom nav & back-to-top FAB.
    await page.addStyleTag({ content: '.bottom-nav, .scroll-top-fab { display: none !important; }' });
    cut = await page.evaluate(() => {
      const el = document.querySelector('[data-shot="banyan-preview"]');
      return Math.round(el.getBoundingClientRect().bottom + window.scrollY + 24);
    });
    // Scroll through the hero band so IntersectionObserver triggers every chart load-in.
    for (let y = 0; y <= cut; y += 500) {
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(900);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    const full = join(tmp, `hero-${theme}.png`);
    await page.screenshot({ path: full, fullPage: true, animations: 'disabled' });
    await context.close();
    const cropped = join(tmp, `hero-${theme}-crop.png`);
    magick(full, '-crop', `x${cut * 2}+0+0`, '+repage', cropped);
    halves.push(cropped);
  }
  magick(halves[0], halves[1], '+append', '-resize', '1800x', '-strip', join(root, 'media/hero.png'));
  console.log('hero: media/hero.png');
}

await browser.close();

// --- examples/README.md --------------------------------------------------
// Generated, so the code beside each preview is the file that was rendered.
const IMPORT_MAP = [
  [/from '\$lib\/index'/g, "from '@frc2064/ui'"],
  [/from '\$lib\/theme\.svelte'/g, "from '@frc2064/ui/theme'"],
  [/from '\$lib\/motion'/g, "from '@frc2064/ui/motion'"],
  [/from '\$lib\/nav'/g, "from '@frc2064/ui/nav'"],
  [/from '\$lib\/([a-z.-]+)'/g, "from '@frc2064/ui/$1'"]
];

// GitHub keeps the spaces on either side of an ampersand as two hyphens.
const headingId = (title) => title.toLowerCase().replace(/[^a-z0-9 -]/g, '').replaceAll(' ', '-');

const sections = [];
for (const example of index.examples) {
  const file = join('examples', example.name, 'Example.svelte');
  let source = await readFile(join(root, file), 'utf8');
  for (const [pattern, replacement] of IMPORT_MAP) source = source.replace(pattern, replacement);

  const image =
    example.capture === 'none'
      ? ''
      : `![${example.title}](${example.name}/preview.${example.capture.startsWith('gif') ? 'gif' : 'png'})\n\n`;

  sections.push(
    `## ${example.title}\n\n${example.blurb}\n\n${image}` +
      '```svelte\n' + source.trimEnd() + '\n```\n\n' +
      `[${example.name}/Example.svelte](${example.name}/Example.svelte)\n`
  );
}

await writeFile(
  join(root, 'examples/README.md'),
  `# Examples\n\n` +
    `If you're trying to figure out how to do something like sort a list of expenses, ` +
    `I'd start with the [Cacao example](#cacao-composite-preview). If you just want to ` +
    `see how one component works, the smaller examples are further down the page.\n\n` +
    `Run \`npm run dev\` from the root of this repo and open [the demo](http://localhost:5174) ` +
    `to try these out. The screenshots come from the same files linked below each example. ` +
    `We use \`$lib\` here so we can edit the components as we go. The snippets use ` +
    `\`@frc2064/ui\` so you can copy them into your app.\n\n` +
    `We [generate this page](../CONTRIBUTING.md#updating-the-screenshots) from the examples ` +
    `and [index.json](index.json). Make changes there so they stick around the next time ` +
    `we take screenshots.\n\n` +
    `${index.examples.map((e) => `- [${e.title}](#${headingId(e.title)}) — ${e.blurb}`).join('\n')}\n\n` +
    sections.join('\n'),
  'utf8'
);
console.log('examples/README.md');

await rm(tmp, { recursive: true, force: true });
