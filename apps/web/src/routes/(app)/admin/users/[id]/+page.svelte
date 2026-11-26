<script lang="ts">
  import { avatarUrl } from '$lib/api';
  import Avatar from '$lib/components/Avatar.svelte';
  import BackLink from '$lib/components/BackLink.svelte';
  import UserEditPanel from '$lib/features/users/components/UserEditPanel.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head><title>{data.user.displayName} | 利用者一覧</title></svelte:head>

<div class="stack">
  <div class="flex flex-col gap-1">
    <div><BackLink href="/admin/users" label="利用者一覧" /></div>
    <div class="flex items-center gap-4">
      <Avatar
        name={data.user.displayName}
        src={data.user.avatarId && avatarUrl(data.user.id, data.user.avatarId)}
      />
      <h1 class="m-0">{data.user.displayName}</h1>
    </div>
  </div>
  {#key data.user.id}
    <UserEditPanel user={data.user} isSelf={data.user.id === data.me.id} />
  {/key}
</div>
