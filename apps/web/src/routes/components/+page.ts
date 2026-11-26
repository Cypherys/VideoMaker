import { dev } from '$app/env';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

// 部品の見本。開発時だけ開ける
export const load: PageLoad = () => {
  if (!dev) error(404, 'Not Found');
};
