import { defineConfig } from "vitest/config";
import { resolve } from "node:path";
export default defineConfig({
  resolve: { alias: { "@": resolve("src") } },
  test: {
    include: ["tests/**/*.test.ts"],
    hookTimeout: 120000,
    testTimeout: 30000,
    fileParallelism: false,
  },
});
