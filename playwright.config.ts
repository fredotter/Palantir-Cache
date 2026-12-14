import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:3217", channel: "chrome", viewport: { width: 1440, height: 900 } },
  webServer: { command: "npm run start -- -p 3217", url: "http://localhost:3217", reuseExistingServer: false },
});
