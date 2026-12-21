import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 60000,
  use: { baseURL: "http://127.0.0.1:3217" },
  webServer: {
    command: "npm run local -- --test",
    url: "http://127.0.0.1:3217",
    timeout: 150000,
    reuseExistingServer: false,
  },
});
