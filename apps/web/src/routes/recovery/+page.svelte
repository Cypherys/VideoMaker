<script lang="ts">
  import Card from '$lib/components/Card.svelte';
  import Link from '$lib/components/Link.svelte';
  import AccountMailForm from '$lib/features/auth/components/AccountMailForm.svelte';
</script>

<svelte:head><title>ログイン方法の再設定</title></svelte:head>

<main class="mx-auto mt-[10vh] max-w-[420px] px-4">
  <Card title="ログイン方法の再設定" headingLevel={1}>
    <AccountMailForm kind="recovery" />
    <p class="text-center"><Link href="/login">ログイン</Link>へ戻る</p>
  </Card>
</main>
