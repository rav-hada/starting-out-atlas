import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/site/**/*.test.ts"],
    // Some tests try every city and amount: a busy computer needs more than the usual 5 seconds.
    testTimeout: 20_000,
  },
});
