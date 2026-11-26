import { existsSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// テスト用の PostgreSQL を使う repository / query のテスト。TEST_DATABASE_URL が必要。
// ルートの .env があれば読み込む（すでに設定されている環境変数（CI）は上書きされない）。
const envFile = new URL('../../.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

export default defineConfig({
  test: {
    include: ['src/**/*.db.test.ts'],
    environment: 'node',
    fileParallelism: false,
    hookTimeout: 60_000,
  },
});
