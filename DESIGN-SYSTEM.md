# Late Roman Audio design system

The English landing page is the visual reference. The landing page, both guides, manual, imprint and privacy policy all load the shared website styles from `src/styles/site.css`. The landing page includes them via `src/styles/main.css`. The website has a single light color scheme.

| Location | Shared values |
| --- | --- |
| `src/styles/palette.css` | `--background`, `--surface`, `--surface-deep`, and `--control-surface` define page and component surfaces. |
| `src/styles/palette.css` | `--text` and `--muted` define copy colors. `--accent` and `--on-accent` pair solid actions with legible labels. `--tertiary`, `--tertiary-strong`, and `--focus-ring` define highlights and interaction colors. |
| `src/styles/palette.css` | `--border`, `--header-divider`, `--header-label`, `--sheet-shadow`, and `--texture-overlay` define details and the paper texture. |
| `src/styles/base.css` | `--font-serif`, `--prose-width`, `--reading-width`, and `--footer-width` define shared typography and reading widths. |

For background, surface and text, edit the corresponding `-rgb` value to update the solid color and its translucent uses together. Inline SVG icons inherit their component color through `currentColor`. The particle canvas reads the computed root text color at startup. `src/styles/checkout.css` maps the site's tokens to [Snipcart's public theme variables](https://docs.snipcart.com/v3/setup/theming). Provider-specific status and payment visuals use the vendor defaults.

## Layout and controls

Center landing section headings and short product lines. Set explanatory paragraphs flush left in a centered column up to `--prose-width` (42rem). Keep technical lists, disclosures, guide and legal copy left aligned. Use the wider reading area for structured content. The three technical links form a centered row with a 1.5rem gap and stack on narrow screens.

Use the tertiary underline with a .2em offset in article, legal and manual copy. Keep navigation actions square and use 180ms color transitions in the header and footer. Reserve circles for dials, lights and position indicators. Keep the existing sheet shadow on the manual.

The landing header contains one 44px particle button outside the collapsible menu. Use the cart icon's 24-unit viewBox and 1.7 stroke. Show pause while running and play while paused. Keep the toggle name stable and expose the pause state through aria-pressed. Hide the control when reduced motion suppresses particles.

The manual uses the shared website header, footer and palette on screen. `src/styles/manual.css` preserves its A6 sheets and cover logo and hides the surrounding website navigation in print.

The static favicon and product assets retain their artwork colors. Standalone recording pages are outside the production build and retain their capture backgrounds. The simulation's peak indicator uses a fixed color to distinguish peak and live values.
