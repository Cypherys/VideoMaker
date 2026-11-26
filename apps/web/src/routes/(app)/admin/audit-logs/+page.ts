import { api } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, url, depends }) => {
  depends('app:audit-logs');
  const cursor = url.searchParams.get('cursor') ?? undefined;
  return { page: await api({ fetch, url }).auditLogs.list(cursor), cursor };
};
