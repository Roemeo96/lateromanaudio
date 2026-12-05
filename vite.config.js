import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve("index.html"),
        imprint: resolve("imprint.html"),
        privacy: resolve("privacy.html"),
        manual: resolve("weltgeist-manual.html"),
      },
    },
  },
});