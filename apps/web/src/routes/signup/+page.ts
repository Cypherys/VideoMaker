import { api } from '$lib/api';
import { redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, url }) => {
  const methods = await api({ fetch, url }).auth.methods();
  if (methods.signup === 'disabled') redirect(307, '/login');
  return { methods };
};
