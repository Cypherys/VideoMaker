import { defineConfig } from '@playwright/test';

// 主要な画面の操作の流れの確認（推奨、9章）。バックエンドと DB を起動した状態で `pnpm test:e2e` を実行する。
export default defineConfig({
  testDir: 'e2e',
  // 開発サーバーの起動直後は、画面の初回の変換に時間がかかる
  timeout: 60_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173',
  },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: 'pnpm dev', url: 'http://localhost:5173', reuseExistingServer: true },
});
