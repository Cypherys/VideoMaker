import { defineConfig } from 'drizzle-kit';

// drizzle-kit（開発用のツール）の設定。アプリの層ではないので process.env を直接読む。
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/infrastructure/db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
  strict: true,
  verbose: true,
});
