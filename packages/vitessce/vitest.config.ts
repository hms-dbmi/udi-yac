import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Node by default; files needing a DOM opt in with an
    // `@vitest-environment jsdom` docblock.
    environment: 'node',
    globals: false,
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
});
