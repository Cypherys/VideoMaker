<script lang="ts">
  import Pagination from '$lib/components/Pagination.svelte';
  import AuditLogTable from '$lib/features/audit-logs/components/AuditLogTable.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head><title>操作履歴一覧</title></svelte:head>

<div class="stack">
  <h1 class="m-0">操作履歴一覧</h1>
  <AuditLogTable items={data.page.items} />
  <Pagination
    firstHref={data.cursor ? '/admin/audit-logs' : undefined}
    nextHref={data.page.nextCursor
      ? `/admin/audit-logs?cursor=${encodeURIComponent(data.page.nextCursor)}`
      : undefined}
  />
</div>
