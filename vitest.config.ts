import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/*.test.ts"],
    maxWorkers: 4,
    testTimeout: 60_000,
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts", "demo/**/*.ts", "scripts/*.ts"],
      exclude: ["src/data/**"],
      thresholds: { lines: 52, branches: 61, functions: 53, statements: 50 },
    },
  },
});
