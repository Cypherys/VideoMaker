import { api } from '$lib/api';
import type { LayoutLoad } from './$types';

/**
 * 認証が必要な画面のグループ。ログイン中のユーザーを取得する。
 * 未認証（401）なら lib/api の共通処理がログイン画面へ移動させる。
 */
export const load: LayoutLoad = async ({ fetch, url, depends }) => {
  depends('app:me');
  const client = api({ fetch, url });
  const [me, methods] = await Promise.all([client.me.get(), client.auth.methods()]);
  return { me, methods };
};
