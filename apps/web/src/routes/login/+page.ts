import { api } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, url }) => {
  const methods = await api({ fetch, url }).auth.methods();
  return { methods };
};
