<script lang="ts">
  import { page } from '$app/state';
  import { PUBLIC_APP_NAME } from '$app/env/public';
  import Menu from '$lib/components/Menu.svelte';
  import NavLink from '$lib/components/NavLink.svelte';
  import ReauthDialog from '$lib/features/auth/components/ReauthDialog.svelte';
  import { logout } from '$lib/features/auth/logout';
  import LogOutIcon from '@lucide/svelte/icons/log-out';
  import UserIcon from '@lucide/svelte/icons/user';
  import type { Snippet } from 'svelte';
  import type { LayoutData } from './$types';

  let { data, children }: { data: LayoutData; children: Snippet } = $props();

  const isActive = (path: string) =>
    page.url.pathname === path || page.url.pathname.startsWith(`${path}/`);
</script>

<header class="flex h-14 items-stretch justify-between border-b bg-card px-6">
  <nav class="flex items-stretch gap-1" aria-label="メイン">
    <a href="/" class="mr-4 flex items-center gap-2 text-base font-bold text-foreground no-underline">
      <span class="size-6 rounded-md bg-primary" aria-hidden="true"></span>{PUBLIC_APP_NAME}
    </a>
    {#if data.me.role === 'admin'}
      <NavLink href="/admin/users" active={isActive('/admin/users')}>利用者一覧</NavLink>
      <NavLink href="/admin/audit-logs" active={isActive('/admin/audit-logs')}>操作履歴一覧</NavLink>
    {/if}
  </nav>
  <div class="flex items-center">
    <Menu
      label="メニュー"
      heading="{data.me.displayName} さん"
      items={[
        { label: 'マイページ', href: '/settings', icon: UserIcon },
        { label: 'ログアウト', onselect: logout, icon: LogOutIcon },
      ]}
    />
  </div>
</header>

<main class="mx-auto max-w-[1080px] p-6">
  {@render children()}
</main>

{#key data.me.id}<ReauthDialog me={data.me} methods={data.methods} />{/key}
