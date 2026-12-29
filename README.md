# Late Roman Audio website

The site presents the Weltgeist expression pedal, its interactive simulator, product manual and coming-soon announcement. It uses static HTML, CSS and JavaScript with Vite.

## Local development

Use Node.js 24.24.0 as pinned in .node-version and npm.

```sh
npm ci --ignore-scripts
npm run dev
```

Edit page templates and copy in the source files. Run `npm run generate:pages` when you change a template or English copy with the dev server running.

## Production build

```sh
npm run build
npm test
npm run preview
```

Vite writes the publishable site to `dist/`. The tests read that directory and check local links, fragment IDs, assets, metadata and checkout consistency.

## Deployment

The [GitHub Pages workflow](.github/workflows/deploy.yml) runs on pushes to `main` and can also be started manually on main. It installs the locked dependencies, builds, verifies the output and publishes only `dist/`. The custom domain `lateromanaudio.de` is managed in GitHub Pages settings and DNS. `public/CNAME` records the intended name. The Actions deployment takes its domain from the Pages settings.

## Source layout

| Path | Responsibility |
| --- | --- |
| `templates/` | Page markup and shared header, footer, logo and metadata. |
| `scripts/generate-pages.mjs`, `scripts/pages.mjs` | Assemble static pages and define the Vite entry points. |
| `src/i18n/en.js`, `src/product.js` | English copy and shared product facts for the site, manual, metadata and shop. |
| `src/styles/palette.css`, `src/styles/base.css` | Colors, typography and layout tokens. See [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md). |
| `src/main.js`, `src/section-particles.js` | Landing-page initialization and deferred 3D and particle features. |
| `src/pedal-simulation.js`, `src/pedal-model.js`, `src/live-audio.js` | Pedal controls, response calculation and local microphone processing. |
| `src/mobile-menu.js`, `src/demo-carousel.js`, `src/reveal-sections.js` | Navigation, demo previews and section transitions. |
| `src/purchase.js`, `src/snipcart.js` | Local quantity controls and a separate, unbundled Snipcart test adapter. |
| `public/` | Static images, GLB model, favicon and hosting metadata. |
| Root HTML and `dist/` | Generated output. Edit the templates to change these pages. |

## Known limitations

The demo carousel contains placeholders. Vite reports a size warning for the deferred 3D viewer. See [security and release gates](tests/PRODUCTION.md) for the current checkout status, CSP and deployment instructions. Performance and accessibility measurements are in [PERFORMANCE-AUDIT.md](PERFORMANCE-AUDIT.md).
