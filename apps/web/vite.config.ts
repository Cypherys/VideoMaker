/// <reference types="vitest/config" />
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // ルートの .env の NODE_ENV はバックエンド用。Vite に拾わせない（拾うと本番ビルドが開発モードになる）
  process.env.VITE_USER_NODE_ENV = '';
  const env = loadEnv(mode, '../../', '');
  return {
    plugins: [
      tailwindcss(),
      sveltekit({
        // $lib は shadcn-svelte の CLI と揃えるために残す
        alias: { $lib: 'src/lib' },
        preprocess: vitePreprocess(),
        // SPA モード。サーバーとして動かさず、静的ファイルとして配信する（4.2）
        adapter: adapter({ fallback: 'index.html' }),
        // 自分のオリジンからの読み込みだけを許可する（7.4）。SvelteKit の起動用インラインスクリプトはハッシュで許可される
        csp: {
          mode: 'hash',
          directives: {
            'default-src': ['self'],
            'script-src': ['self'],
            'style-src': ['self', 'unsafe-inline'],
            'img-src': ['self', 'data:'],
            'font-src': ['self'],
            'connect-src': ['self'],
            'object-src': ['none'],
            'base-uri': ['self'],
            'form-action': ['self'],
          },
        },
      }),
    ],
    // リポジトリ直下の .env を使う（PUBLIC_ 接頭辞のものだけがフロントエンドに渡る）
    envDir: '../../',
    server: {
      // 'localhost' だと環境によって IPv6（::1）だけで待ち受け、devcontainer のポート転送（127.0.0.1 へ接続）から届かない
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      // フロントエンドと API を同じオリジンにする（4.2）。/api をバックエンドに転送する
      proxy: {
        '/api': {
          target: env.DEV_BACKEND_URL || 'http://127.0.0.1:3000',
          changeOrigin: false,
        },
      },
    },
    resolve: process.env.VITEST ? { conditions: ['browser'] } : undefined,
    test: {
      include: ['src/**/*.test.ts'],
      environment: 'jsdom',
      setupFiles: ['./vitest.setup.ts'],
    },
  };
});
