import { error } from '@sveltejs/kit';
import type { LayoutLoad } from './$types';

// 表示の切り替えのためだけの確認。権限の判定はバックエンド（usecase と domain）で行う
export const load: LayoutLoad = async ({ parent }) => {
  const { me } = await parent();
  if (me.role !== 'admin') error(403, { message: 'この画面を表示する権限がありません' });
  return {};
};
