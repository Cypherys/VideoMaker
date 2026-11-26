<script lang="ts">
  import Card from '$lib/components/Card.svelte';
  import EmailChangeConfirm from '$lib/features/settings/components/EmailChangeConfirm.svelte';
</script>

<svelte:head>
  <title>メールアドレスの確認</title>
  <meta name="referrer" content="no-referrer" />
</svelte:head>

<main class="mx-auto mt-[10vh] max-w-[420px] px-4">
  <Card title="メールアドレスの確認" headingLevel={1}>
    <EmailChangeConfirm />
  </Card>
</main>
