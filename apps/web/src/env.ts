import { defineEnvVars } from '@sveltejs/kit/env';

// ブラウザに渡す環境変数（PUBLIC_ 接頭辞のものだけ。秘密情報を置かない）
export const variables = defineEnvVars({
  PUBLIC_APP_NAME: {
    public: true,
    schema: (value) => value || 'App',
    description: '画面に出すアプリの名前',
  },
  PUBLIC_API_BASE_URL: {
    public: true,
    schema: (value) => value ?? '',
    description: '空なら同じオリジンの /api を使う',
  },
});
