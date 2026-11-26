import { defineConfig } from 'vitest/config';

// DB も外部 API も使わない単体テスト。
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    exclude: ['src/**/*.db.test.ts'],
    environment: 'node',
  },
});
