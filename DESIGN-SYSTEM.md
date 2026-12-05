# Late Roman Audio design system

The English landing page is the visual reference. The landing page, manual, imprint and privacy policy all load the shared website styles from `src/styles/site.css`. The landing page includes them via `src/styles/main.css`. The website has a single light color scheme.

| Location | Shared values |
| --- | --- |
| `src/styles/palette.css` | `--background`, `--surface`, `--surface-deep`, and `--control-surface` define page and component surfaces. |
| `src/styles/palette.css` | `--text` and `--muted` define copy colors. `--accent` and `--on-accent` pair solid actions with legible labels. `--tertiary`, `--tertiary-strong`, and `--focus-ring` define highlights and interaction colors. |
| `src/styles/palette.css` | `--border`, `--header-divider`, `--header-label`, `--panel-shadow`, `--sheet-shadow`, and `--texture-overlay` define details and the paper texture. |
| `src/styles/base.css` | `--font-serif`, `--reading-width`, and `--footer-width` define shared typography and reading widths. |

For background, surface and text, edit the corresponding `-rgb` value to update the solid color and its translucent uses together. Inline SVG icons inherit their component color through `currentColor`. The particle canvas reads the computed root text color at startup. `src/styles/checkout.css` maps the site's tokens to [Snipcart's public theme variables](https://docs.snipcart.com/v3/setup/theming). Provider-specific status and payment visuals use the vendor defaults.

The manual uses the shared website header, footer and palette on screen. `src/styles/manual.css` preserves its A6 sheets and cover logo and hides the surrounding website navigation in print.

The static favicon and product assets retain their artwork colors. Standalone recording pages are outside the production build and retain their capture backgrounds. The simulation's peak indicator uses a fixed color to distinguish peak and live values.
