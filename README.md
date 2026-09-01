# @frc2064/ui

Material 3 Expressive design system for FRC Team 2064's web apps.

## Installation

```bash
npm install github:FRC-2064/ui#v0.1.0
```

Add exactly two lines to the app's own stylesheet:

```css
@import "tailwindcss";
@import "@frc2064/ui/ui.css";
```

`ui.css` carries its own `@source` directive, so Tailwind scans this
package's components and generates the utility classes their markup uses
with no further configuration required on the consumer's side.
