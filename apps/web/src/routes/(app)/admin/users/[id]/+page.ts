import { api } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, url, params, depends }) => {
  depends('app:users');
  const user = await api({ fetch, url }).users.get(params.id);
  return { user };
};
