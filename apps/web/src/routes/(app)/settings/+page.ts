import { api } from '$lib/api';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, url, depends }) => {
  depends('app:passkeys');
  depends('app:avatar');
  const client = api({ fetch, url });
  const [methods, { avatarId }] = await Promise.all([client.auth.methods(), client.me.avatar()]);
  const passkeys = methods.methods.includes('passkey') ? (await client.passkeys.list()).items : [];
  return { methods, passkeys, avatarId };
};
