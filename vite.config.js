import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { pages } from "./scripts/pages.mjs";

export default defineConfig({
  build: {
    rollupOptions: {
      input: pages.map(page => fileURLToPath(new URL(page + ".html", import.meta.url))),
    },
  },
});
