# Late Roman Audio website

Run `npm ci`, then `npm run dev` for local development. Use `npm run build` for the production output and `npm run preview` to serve that output. After editing a template or English copy with the dev server running, run `npm run generate:pages` to regenerate the affected HTML from source.

| Path | Responsibility |
| --- | --- |
| `templates/*.html` | Page content and metadata for the landing page, manual, imprint and privacy policy. |
| `templates/partials/` | Shared header, footer and stacked logo, plus the landing navigation, social link and repeated demo card. |
| `src/i18n/en.js` | English copy and labels used during HTML generation. |
| `src/product.js` | Product facts shared by the landing page, manual, structured data and checkout. |
| `scripts/generate-pages.mjs`, `scripts/pages.mjs` | Assemble static HTML and list the public pages. Vite uses the same page list. |
| `src/main.js` | Initializes the interactive landing page and connects the simulation output to the particles. Informational pages use HTML and CSS only. |
| `src/mobile-menu.js`, `src/demo-carousel.js`, `src/reveal-sections.js` | Own their respective UI behavior. |
| `src/pedal-simulation.js`, `src/pedal-model.js`, `src/live-audio.js`, `src/range-fill.js` | Handle simulation inputs and rendering, pedal calculations, microphone capture and range-track styling, respectively. |
| `src/section-particles.js` | Starts and updates decorative canvases, respecting reduced-motion preferences. |
| `src/purchase.js`, `src/snipcart.js` | Sync the product quantity and load the external checkout on the first shop action, respectively. |
| `src/styles/site.css`, `src/styles/main.css` | Load the shared design system and site shell, then the landing-page styles. Legal and manual layouts have separate stylesheets. See [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md). |
| `public/` | Static assets copied to the build output, including the product image, model, and hosting metadata. |
| Root HTML files and `dist/` | Generated files. Edit the source templates. The deployment workflow publishes `dist/`. |

Vite, Model Viewer, and the tsParticles engine, preset and wobble updater are in use. The repository has no automated test script.
