import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.perft.test.ts'],
    testTimeout: 600_000,
  },
});
