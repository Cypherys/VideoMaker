import { api } from '$lib/api';
import { validateForm } from '$lib/utils/form';
import { userListQuerySchema } from '@app/shared';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, url, depends }) => {
  depends('app:users');
  // 条件は URL に置き、再読み込みや共有ができるようにする。正しくない条件は無視する
  const params = Object.fromEntries([...url.searchParams].filter(([, v]) => v !== ''));
  const parsed = validateForm(userListQuerySchema.omit({ limit: true }), params);
  const { cursor, ...filter } = parsed.ok ? parsed.data : {};
  const page = await api({ fetch, url }).users.list({ ...filter, cursor });
  return { page, cursor, filter };
};
