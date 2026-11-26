import { api } from '$lib/api';
import type { PageLoad } from './$types';

// トークンは URL のフラグメントにあるので、ここでは扱わない（+page.svelte で読む）
export const load: PageLoad = async ({ fetch, url }) => {
  const methods = await api({ fetch, url }).auth.methods();
  return { methods };
};
