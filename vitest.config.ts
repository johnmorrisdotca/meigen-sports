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
      thresholds: { lines: 53, branches: 62, functions: 56, statements: 52 },
    },
  },
});
