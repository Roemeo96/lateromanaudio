import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { pages } from "./scripts/pages.mjs";
import { presentationHeaders } from "./scripts/headers.mjs";

export default defineConfig({
  preview: { headers: presentationHeaders },
  build: {
    rolldownOptions: {
      input: pages.map(page => fileURLToPath(new URL(page + ".html", import.meta.url))),
      output: {
        // Keep one asynchronous boundary during canvas setup. Inlining the
        // movement plugin as well caused a long task on throttled desktop.
        codeSplitting: {
          groups: [{
            name: "particle-move",
            test: /[\\/]@tsparticles[\\/].*MovePluginInstance\.js$/,
            priority: 10,
            includeDependenciesRecursively: false,
          }, {
            name: "section-particles",
            test: /[\\/](@tsparticles[\\/]|src[\\/]section-particles\.js$)/,
            includeDependenciesRecursively: false, // Keep Vite's shared preload helper in the entry.
          }],
        },
      },
    },
  },
});
