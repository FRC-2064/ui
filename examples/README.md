# Examples

Every example here is a real component that the demo app renders: run
`npm run dev` and the page at :5174 is exactly this list, in this order.
The previews are screenshots of that page, so the code below each image
is the code that produced it.

The sources import from `$lib` because they compile inside this repo;
the snippets below show the `@frc2064/ui` specifier you would write in an
app. That is the only difference.

**This file is generated** by `scripts/capture-examples.mjs` -- edit the
examples or `examples/index.json`, not this file.

- [Type](#type) — The type scale, and the brand layer on top of it.
- [Buttons](#buttons) — Five variants, two sizes, and the icon-only forms.
- [Chips](#chips) — Status and category labels.
- [Surfaces](#surfaces) — Cards, stat tiles and panels.
- [Inputs](#inputs) — M3Input and M3Select, with helper and error text.
- [Page header](#page-header) — Title, stat line and an actions slot.
- [Segmented toggle](#segmented-toggle) — A two-or-more-way switch with a sliding pill.
- [Modal and drawer](#modal-and-drawer) — The modal scales in; the drawer slides from the edge.
- [Toasts](#toasts) — A queue, not a stack: one snackbar at a time.
- [Theme controls](#theme-controls) — ThemeToggle and ThemePicker, both driven by your own store.
- [Motion](#motion) — The shared durations and easings, on a reordering list.
- [App shell](#app-shell) — SiteHeader on desktop, BottomNav on phones.
- [Scroll to top](#scroll-to-top) — Back-to-top for long list views.

## Type

The type scale, and the brand layer on top of it.

![Type](type/preview.png)

```svelte
<!-- The type scale is plain classes, so it works on any element. -->
<div class="space-y-1">
  <p class="t-eyebrow">Eyebrow — brand</p>
  <p class="t-display text-3xl">Display — brand</p>

  <p class="type-display">Display</p>
  <p class="type-headline">Headline</p>
  <p class="type-title">Title</p>
  <p class="type-body">Body</p>
  <p class="type-label">Label</p>
  <p class="type-num">1,234.56</p>
</div>

<!--
  Also available: type-title-lg, type-body-lg, type-body-sm, type-label-sm.
  `type-num` is tabular figures, so columns of money line up.

  `t-display` and `t-eyebrow` are the brand layer -- the heavy uppercase
  italic of the 2064 wordmark. Everything else uses the neutral scale.
-->
```

[type/Example.svelte](type/Example.svelte)

## Buttons

Five variants, two sizes, and the icon-only forms.

![Buttons](buttons/preview.png)

```svelte
<script lang="ts">
  import { Pencil } from 'lucide-svelte';
</script>

<div class="flex flex-wrap items-center gap-2">
  <button class="btn btn-filled">Filled</button>
  <button class="btn btn-tonal">Tonal</button>
  <button class="btn btn-outlined">Outlined</button>
  <button class="btn btn-text">Text</button>
  <button class="btn btn-danger">Danger</button>
  <button class="btn btn-filled" disabled>Disabled</button>
</div>

<div class="mt-3 flex flex-wrap items-center gap-2">
  <button class="btn btn-filled btn-sm">Small</button>
  <button class="btn btn-filled btn-lg">Large</button>

  <!-- Icon-only. Always give it a title: there is no text to read. -->
  <button class="icon-btn" title="Edit"><Pencil size={18} /></button>
  <button class="icon-btn icon-btn-tonal" title="Edit"><Pencil size={18} /></button>
  <button class="icon-btn icon-btn-filled" title="Edit"><Pencil size={18} /></button>
  <button class="icon-btn icon-btn-sm" title="Edit"><Pencil size={16} /></button>
</div>
```

[buttons/Example.svelte](buttons/Example.svelte)

## Chips

Status and category labels.

![Chips](chips/preview.png)

```svelte
<div class="flex flex-wrap items-center gap-2">
  <span class="chip">Neutral</span>
  <span class="chip chip-primary">Primary</span>
  <span class="chip chip-secondary">Secondary</span>
  <span class="chip chip-tertiary">Tertiary</span>
  <span class="chip chip-success">Success</span>
  <span class="chip chip-error">Error</span>
  <span class="chip chip-outlined">Outlined</span>
  <span class="chip chip-sm">Small</span>
</div>
```

[chips/Example.svelte](chips/Example.svelte)

## Surfaces

Cards, stat tiles and panels.

![Surfaces](surfaces/preview.png)

```svelte
<div class="space-y-3">
  <div class="grid gap-3 sm:grid-cols-4">
    <div class="card p-4">card</div>
    <div class="card card-elevated p-4">card-elevated</div>
    <div class="card card-outlined p-4">card-outlined</div>
    <!-- card-interactive adds the hover and press states for a clickable card. -->
    <div class="card card-interactive p-4">card-interactive</div>
  </div>

  <div class="stat-tile">
    <p class="stat-label">Season total</p>
    <p class="stat-value type-num">$12,345</p>
    <p class="stat-note">across 84 expenses</p>
  </div>

  <div class="panel p-4"><p class="panel-title">Panel</p></div>
</div>
```

[surfaces/Example.svelte](surfaces/Example.svelte)

## Inputs

M3Input and M3Select, with helper and error text.

![Inputs](inputs/preview.png)

```svelte
<script lang="ts">
  import { M3Input, M3Select } from '@frc2064/ui';

  let email = $state('');
  let role = $state('member');

  const invalid = $derived(email.length > 0 && !email.includes('@'));
</script>

<div class="grid gap-4 sm:grid-cols-2">
  <M3Input
    label="Email"
    type="email"
    bind:value={email}
    required
    helper="We only use this to sign you in."
    error={invalid ? 'That is not an email address.' : undefined}
  />

  <M3Select
    label="Role"
    bind:value={role}
    options={[
      { value: 'member', label: 'Member' },
      { value: 'lead', label: 'Lead' },
      { value: 'mentor', label: 'Mentor' }
    ]}
    helper="Controls what they can edit."
  />
</div>

<!--
  M3Input `type` is text | number | email | url | date | password, plus
  placeholder, disabled, id and class. For a value that does not live in a
  plain $state, use the oninput / onchange handlers instead of bind:.
-->
```

[inputs/Example.svelte](inputs/Example.svelte)

## Page header

Title, stat line and an actions slot.

![Page header](page-header/preview.png)

```svelte
<script lang="ts">
  import { PageHeader } from '@frc2064/ui';
</script>

<PageHeader
  title="Expenses"
  stat="$12,345 this season"
  description="Everything the team has bought, and who is still owed."
>
  {#snippet actions()}
    <button class="btn btn-filled">New expense</button>
  {/snippet}
</PageHeader>
```

[page-header/Example.svelte](page-header/Example.svelte)

## Segmented toggle

A two-or-more-way switch with a sliding pill.

![Segmented toggle](segmented/preview.png)

```svelte
<script lang="ts">
  import { SegmentedToggle, type SegmentedOption } from '@frc2064/ui';

  let view = $state('open');

  const options: SegmentedOption[] = [
    { value: 'open', label: 'Open', badge: 3 },
    { value: 'closed', label: 'Closed' },
    { value: 'all', label: 'All of them' }
  ];
</script>

<SegmentedToggle {options} bind:value={view} ariaLabel="Expense view" />

<p class="type-body-sm mt-2">Showing: {view}</p>

<!--
  Options also take an `icon` (any lucide component). Pass
  class="segmented-full" to stretch the strip to its container, and use
  `onchange` instead of bind: when the value lives behind a setter.
-->
```

[segmented/Example.svelte](segmented/Example.svelte)

## Modal and drawer

The modal scales in; the drawer slides from the edge.

![Modal and drawer](modal-drawer/preview.gif)

```svelte
<script lang="ts">
  import { M3Modal, M3Drawer } from '@frc2064/ui';

  let modalOpen = $state(false);
  let drawerOpen = $state(false);
</script>

<div class="flex flex-wrap gap-2">
  <button class="btn btn-filled" onclick={() => (modalOpen = true)}>Modal</button>
  <button class="btn btn-tonal" onclick={() => (drawerOpen = true)}>Drawer</button>
</div>

<M3Modal
  bind:open={modalOpen}
  title="Edit expense"
  description="Changes are logged to the audit trail."
  maxWidth="lg"
  onclose={() => (modalOpen = false)}
>
  <p class="type-body">Body.</p>
</M3Modal>

<M3Drawer bind:open={drawerOpen} title="Filters" onclose={() => (drawerOpen = false)}>
  <p class="type-body">Body.</p>
  {#snippet footer()}
    <button class="btn btn-text" onclick={() => (drawerOpen = false)}>Close</button>
  {/snippet}
</M3Drawer>

<!--
  maxWidth is sm | md | lg | xl | 2xl and defaults to lg. Both take `onclose`
  because they also close on Escape and on a backdrop click, and the parent
  has to hear about it.
-->
```

[modal-drawer/Example.svelte](modal-drawer/Example.svelte)

## Toasts

A queue, not a stack: one snackbar at a time.

![Toasts](toasts/preview.png)

```svelte
<script lang="ts">
  import { Toast, toasts } from '@frc2064/ui';
</script>

<!-- Mount <Toast /> once near the app root, not per call site. -->
<Toast />

<div class="flex flex-wrap gap-2">
  <button class="btn btn-filled" onclick={() => toasts.show('Saved')}>Success</button>
  <button class="btn btn-tonal" onclick={() => toasts.show('Heads up', 'info')}>Info</button>
  <button class="btn btn-danger" onclick={() => toasts.show('That failed', 'error')}>Error</button>
</div>

<!--
  show(text, type) takes 'success' (the default), 'info' or 'error', and
  clears itself after four seconds; toasts.dismiss() clears it early. One is
  visible at a time -- a second show() replaces the first rather than
  stacking, so a retry does not pile up.
-->
```

[toasts/Example.svelte](toasts/Example.svelte)

## Theme controls

ThemeToggle and ThemePicker, both driven by your own store.

![Theme controls](theme/preview.png)

```svelte
<script lang="ts">
  import { ThemePicker, ThemeToggle, createTheme } from '@frc2064/ui';

  // Both controls take the store as a prop rather than importing a singleton:
  // the localStorage key belongs to the app, not to the library.
  let { theme = createTheme({ key: 'ui_demo_theme' }) } = $props();
</script>

<div class="flex items-center gap-4">
  <ThemeToggle {theme} />
  <span class="type-body-sm">preference: {theme.preference} → resolved: {theme.resolved}</span>
</div>

<div class="mt-3">
  <ThemePicker {theme} />
</div>
```

[theme/Example.svelte](theme/Example.svelte)

## Motion

The shared durations and easings, on a reordering list.

![Motion](motion/preview.gif)

```svelte
<script lang="ts">
  import { flip } from 'svelte/animate';
  import { fly, scale } from 'svelte/transition';
  import { listItem } from '@frc2064/ui/motion';

  let rows = $state([
    { id: 1, name: 'Drivetrain gearbox', cost: '$412.00' },
    { id: 2, name: 'Polycarbonate sheet', cost: '$88.50' },
    { id: 3, name: 'Limelight mount', cost: '$34.20' },
    { id: 4, name: 'Battery charger', cost: '$219.99' }
  ]);

  const shuffle = () => (rows = [...rows].sort(() => Math.random() - 0.5));
  const drop = () => (rows = rows.slice(0, -1));
</script>

<div class="mb-3 flex gap-2">
  <button class="btn btn-tonal btn-sm" onclick={shuffle}>Shuffle</button>
  <button class="btn btn-text btn-sm" onclick={drop} disabled={rows.length === 0}>Remove</button>
</div>

<div class="space-y-2">
  {#each rows as row (row.id)}
    <div
      class="card flex items-center justify-between p-3"
      animate:flip={listItem.flip}
      in:fly={listItem.in}
      out:scale={listItem.out}
    >
      <span class="type-body">{row.name}</span>
      <span class="type-num">{row.cost}</span>
    </div>
  {/each}
</div>

<!--
  `listItem` is a ready-made { flip, in, out } bundle: cards scale and slide.
  `listRow` is its table equivalent -- rows only fade, because a <tr> cannot
  be transformed independently of its cells in every engine. Reordering is
  always the slowest of the three: it is the change the eye has to track.
-->
```

[motion/Example.svelte](motion/Example.svelte)

## App shell

SiteHeader on desktop, BottomNav on phones.

![App shell](shell/preview.png)

```svelte
<script lang="ts">
  import { BottomNav, SiteHeader, ThemeToggle, createTheme, type NavItem } from '@frc2064/ui';
  import { LayoutDashboard, Users, Wallet } from 'lucide-svelte';

  let { theme = createTheme({ key: 'ui_demo_theme' }) } = $props();

  // In a real app: page.url.pathname (SvelteKit) or Astro.url.pathname.
  // Neither component can read a router itself -- $app/state does not exist
  // inside an Astro island.
  const pathname = '/money';

  const items: NavItem[] = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/money', label: 'Money', icon: Wallet, badge: 3 },
    { href: '/team', label: 'Team', icon: Users }
  ];
</script>

<SiteHeader {items} {pathname}>
  {#snippet brand()}<span class="t-display text-xl">2064</span>{/snippet}
  {#snippet actions()}<ThemeToggle {theme} />{/snippet}
</SiteHeader>

<BottomNav {items} {pathname} />

<!--
  SiteHeader is the desktop strip; BottomNav replaces it below `md`, where
  the segmented nav would need ~770px and would scroll with no affordance.
  `badge` is a resolved count, not a key -- what it counts is the app's
  business. Both normalise trailing slashes before comparing, so the same
  nav lights up under either router.
-->
```

[shell/Example.svelte](shell/Example.svelte)

## Scroll to top

Back-to-top for long list views.

```svelte
<script lang="ts">
  import { ScrollToTop } from '@frc2064/ui';
</script>

<!--
  Drop it once at the bottom of a long page. It fades in after 400px of
  scroll, sits above the bottom nav, and takes no props.
-->
<ScrollToTop />
```

[scroll-to-top/Example.svelte](scroll-to-top/Example.svelte)
