import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  webServer: {
    command: "pnpm dev",
    port: 3000,
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL: "http://localhost:3000",
  },
  projects: [
    { name: "chromium", use: { ...require("@playwright/test").devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...require("@playwright/test").devices["Desktop Firefox"] } },
  ],
});
