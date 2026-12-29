# Website regression checks

Use Node 24.24.0, npm and the locked Playwright version. From the repository root:

```sh
npm ci --ignore-scripts
npx playwright install chromium --only-shell
npm run qa
```

The QA command generates the six HTML files, rebuilds dist, runs the Node tests and starts a private Vite preview on 127.0.0.1:4297 for Playwright. Keep that port free. Never put hand-edited files in dist or the generated root pages. No development server, provider credentials or real microphone are needed.

For focused reruns after building:

- `npm test` runs checks including DSP, simulation, metadata, structured data and recursive build inventory. This also runs in the existing deployment workflow.
- `npm run test:browser` runs Chromium against the last build.
- `npm run test:visual` compares ten PNGs at 320, 390, 768, 1024 and 1440 CSS pixels, 900 px high, DPR 1. The Windows reference environment uses Chromium headless shell and system fonts. On a different OS run `npm run test:browser -- --grep-invert @visual` for functional checks without platform-specific font comparisons.
- Set `QA_TRACE=1` for failure traces. Playwright replaces test-results on each run. Screenshots of failures and image differences are written there.
- Only after reviewing an intentional design change on Windows, run `npm run test:visual -- --update-snapshots=changed`, inspect every PNG diff and rerun without the flag. Missing images fail ordinary checks. The references cover the landing viewport and simulation controls, excluding moving charts and WebGL. Reduced motion, decoded hero imagery, loaded fonts and disabled CSS animations stabilize the comparison. At most 0.2% differing pixels are tolerated per image.

The PR and manual workflow uses Windows Server 2025 for the reference fonts and Node 24.24.0. It has read access only and retains failure artifacts for seven days. The main deployment calls the same workflow and publishes its tested Pages artifact. No real payment requests are allowed. The fixture blocks external HTTP requests, supplies denied microphone permission by default and simulates unavailable WebGL except for the dedicated real model test. Checkout tests inject an isolated adapter with local SDK stubs. The presentation build ships no SDK. See [production checks](PRODUCTION.md). Mouse and touch tests use real Chromium pointer events. These tests do not establish device performance, screen reader compatibility or production CSP compatibility.

## AUDIO-01 regression (fixed)

Obsolete smoothing resets used to throw before microphone cleanup and on tab hiding. The regular suite now requires both synthetic tracks to end and the application AudioContext to close on each of three Live Audio → Manual cycles. It also checks denied and delayed permission, simulated tab visibility changes, and that a disconnect error cannot prevent context closure or cause further analyser reads. No expected failure or special environment flag is needed.

After building, run the focused regression:

```powershell
npm run test:browser -- --grep "synthetic microphone"
```

## Pedal simulation

```sh
node --test tests/simulation.test.mjs
npm run test:browser -- simulation.spec.js
node --expose-gc tests/benchmark-simulation.mjs
node --expose-gc tests/benchmark-simulation.mjs --verify
```

The Node regression test advances 30 minutes at 0.5 ms per step, including both endpoints. It checks all 3,600,001 samples are processed and the canvas wakes with the correct phase and envelope after a long offscreen interval. The browser test also checks the real canvas and watches for redundant DOM mutations on silent input.

The standalone benchmark uses a virtual clock, a 900 × 180 canvas stub and a 12.5 Hz sine at level 0.6. It runs 600 idle and 600 active frames at 60 Hz, then 1,800 offscreen seconds in one-second batches. It samples Node heap and ArrayBuffer bytes separately after forced GC. CPU time covers the process, including GC. These numbers exclude browser layout, rasterization, GPU and audio device costs. Use the median of three fresh processes on the same machine. Run verification separately because hashing the path affects timings.

For the renderer comparison, both variants used the same signal driver. The baseline was a temporary copy of `src/dynamics-transition.js` from `e34ccff` with its local `const history = []` moved to the benchmark as the second initializer argument. The new renderer receives the ring instead. Under Node 24.19.0 the SHA-256 of all active moveTo/lineTo coordinate pairs was identical in both runs, `ae925ee1ae353407e7c2c4e0760bf3423b7e411c4fca71493764959be1aa57e6`. The hash is diagnostic and may vary across JS engines. Timing is deliberately excluded from CI assertions.

## Artifact inventory

assets.json records uncompressed bytes per path after [model optimization](MODEL.md) and [runtime optimization](PERFORMANCE.md), with Vite's eight-character JS/CSS hashes removed for comparison. Check the diagnostics of `npm test` for each size, signed change, NEW or REMOVED paths and gzip totals. Review intentional changes before updating individual baseline entries. No automatic rebasing. Smaller artifacts and removals are allowed subject to existing reference tests.

| Metric | Baseline in bytes | Ceiling in bytes |
| --- | ---: | ---: |
| Entire dist (29 files) after [guides](SEO-6b.md) | 8,948,799 | 9,150,000 |
| JS | 1,155,813 | 1,200,000 |
| section-particles.js | 97,463 | 105,000 |
| CSS | 61,225 | 64,000 |
| HTML | 93,056 | 100,000 |
| Entry JS gzip | 11,927 | 20,000 |
| All CSS gzip | 14,858 | 16,000 |
| models/weltgeist.glb | 6,141,348 | 6,250,000 |
| models/environments/forest.hdr | 925,957 | 950,000 |

Other files have a ceiling of 250,000 bytes or 105% of their baseline, whichever is larger. This includes the deferred model-viewer chunk (1,023,167 bytes). New large files need review. Deployment size differs from initial network transfer.
