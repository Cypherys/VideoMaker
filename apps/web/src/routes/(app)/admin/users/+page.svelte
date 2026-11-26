<script lang="ts">
  import Button from '$lib/components/Button.svelte';
  import Pagination from '$lib/components/Pagination.svelte';
  import CreateUserDialog from '$lib/features/users/components/CreateUserDialog.svelte';
  import UserFilter from '$lib/features/users/components/UserFilter.svelte';
  import UserTable from '$lib/features/users/components/UserTable.svelte';
  import { userListHref } from '$lib/features/users/user-list-href';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let creating = $state(false);
</script>

<svelte:head><title>利用者一覧</title></svelte:head>

<div class="stack">
  <div class="flex items-center justify-between">
    <h1 class="m-0">利用者一覧</h1>
    <Button onclick={() => (creating = true)}>利用者を追加</Button>
  </div>

  {#key JSON.stringify(data.filter)}<UserFilter filter={data.filter} />{/key}

  <UserTable users={data.page.items} filtered={Object.keys(data.filter).length > 0} />

  <Pagination
    firstHref={data.cursor ? userListHref(data.filter) : undefined}
    nextHref={data.page.nextCursor
      ? userListHref({ ...data.filter, cursor: data.page.nextCursor })
      : undefined}
  />
</div>

<CreateUserDialog bind:open={creating} />
