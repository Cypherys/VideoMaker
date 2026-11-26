<script lang="ts">
  import { goto } from '$app/navigation';
  import Card from '$lib/components/Card.svelte';
  import Link from '$lib/components/Link.svelte';
  import AccountMailForm from '$lib/features/auth/components/AccountMailForm.svelte';
  import SignUpForm from '$lib/features/auth/components/SignUpForm.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  const onsuccess = () => goto('/', { replace: true, refreshAll: true });
</script>

<svelte:head><title>アカウントの作成</title></svelte:head>

<main class="mx-auto mt-[10vh] max-w-[420px] px-4">
  <Card title="アカウントの作成" headingLevel={1}>
    {#if data.methods.signup === 'email'}
      <AccountMailForm kind="signup" />
    {:else}
      <SignUpForm passwordMinLength={data.methods.passwordPolicy.minLength} {onsuccess} />
    {/if}
    <p class="text-center">
      アカウントをお持ちの場合は<Link href="/login">ログイン</Link>
    </p>
  </Card>
</main>
