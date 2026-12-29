import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4297";
export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  reporter: "list",
  forbidOnly: !!process.env.CI,
  updateSnapshots: "none",
  snapshotPathTemplate: "{testDir}/references/{arg}{ext}",
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    launchOptions: { args: ["--disable-gpu"] },
    serviceWorkers: "block",
    screenshot: "only-on-failure",
    trace: process.env.QA_TRACE ? "retain-on-failure" : "off",
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4297 --strictPort",
    url: baseURL,
    reuseExistingServer: false,
  },
});
