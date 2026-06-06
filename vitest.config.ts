import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['engine/**/*.test.ts', 'scripts/**/*.test.ts', 'game/**/*.test.ts'],
    environment: 'node',
    coverage: { provider: 'v8' },
  },
});
