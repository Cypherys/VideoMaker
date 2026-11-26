import { defineConfig } from 'tsup';

// 3つのエントリポイント（HTTP API、worker、CLI）を同じパッケージからビルドする。
export default defineConfig({
  entry: {
    api: 'src/main/api.ts',
    worker: 'src/main/worker.ts',
    cli: 'src/main/cli.ts',
  },
  format: 'esm',
  platform: 'node',
  target: 'node22',
  sourcemap: true,
  clean: true,
  // packages/shared は TypeScript のソースで提供しているので、バンドルに含める
  noExternal: ['@app/shared'],
});
