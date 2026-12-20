<p align="left">
  <img src="https://ui.pxr0.dev/favicon.svg" alt="pxui logo" width="40" height="40" />
</p>

# pxui

Zero-dependency pixel UI components built with CSS tokens, native HTML primitives, and Web Components.

Documentation & live previews: https://ui.pxr0.dev

## Install

```sh
npm install @polyzero/ui
# or
bun add @polyzero/ui
```

## Quick Start

Import all styles and register all Web Components:

```js
import "@polyzero/ui/css";
import "@polyzero/ui";
```

Or import only what you need:

```js
import "@polyzero/ui/tokens.css";
import "@polyzero/ui/primitives.css";
import "@polyzero/ui/components/dialog";
import "@polyzero/ui/components/combobox";
```

Optional CSS layers:

- `@polyzero/ui/css` — All layers in order
- `@polyzero/ui/tokens.css` — Theme tokens, font variables, and base resets
- `@polyzero/ui/primitives.css` — Buttons, inputs, cards, tables, alerts, meters, navigation
- `@polyzero/ui/borders.css` — Stone rails, wood rails, cloud panel, stepped edges
- `@polyzero/ui/dither.css` — Bayer dither patterns and motion utilities

## Themes

Set `data-px-theme` to `base`, `cloud` (default), `stone`, or `wood`, and optionally `data-px-mode` to `light` or `dark` (defaults to system preference):

```html
<html lang="en" data-px-theme="cloud" data-px-mode="dark">
```

## Development

```sh
npm run dev         # Start docs dev server
npm run build:docs  # Build docs to docs/dist
npm test            # Run checks
```

## License

MIT
