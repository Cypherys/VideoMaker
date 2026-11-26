<script lang="ts">
  import { page } from '$app/state';
  import Actions from '$lib/components/Actions.svelte';
  import Card from '$lib/components/Card.svelte';
  import LinkButton from '$lib/components/LinkButton.svelte';

  const titles: Record<number, string> = {
    403: '権限がありません',
    404: 'ページが見つかりません',
  };
</script>

<main class="mx-auto mt-[10vh] max-w-[560px] px-4">
  <Card title={titles[page.status] ?? 'エラーが発生しました'} headingLevel={1}>
    <p>{page.error?.message ?? ''}</p>
    {#if page.error?.requestId}
      <p class="text-muted-foreground">問い合わせ用 ID: {page.error.requestId}</p>
    {/if}
    <Actions><LinkButton href="/" variant="primary">トップへ戻る</LinkButton></Actions>
  </Card>
</main>
