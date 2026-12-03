import { defineConfig, devices } from "@playwright/test";

const explicitBaseUrl = process.env.PLAYWRIGHT_BASE_URL;
const e2ePort = Number(process.env.PLAYWRIGHT_PORT || 3100);
const baseURL = explicitBaseUrl || `http://127.0.0.1:${e2ePort}`;

export default defineConfig({
  testDir: "./tests/website/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: explicitBaseUrl
    ? {
        command: "npm run start",
        url: explicitBaseUrl,
        reuseExistingServer: true,
        timeout: 120000,
      }
    : {
        command: "npm run start",
        url: baseURL,
        env: {
          ...process.env,
          PORT: String(e2ePort),
        },
        // Never reuse an external/stale server so E2E always runs against the fresh build.
        reuseExistingServer: false,
        timeout: 120000,
      },
});
