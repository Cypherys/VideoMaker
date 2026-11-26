<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import Card from '$lib/components/Card.svelte';
  import Link from '$lib/components/Link.svelte';
  import Separator from '$lib/components/Separator.svelte';
  import PasskeyLoginButton from '$lib/features/auth/components/PasskeyLoginButton.svelte';
  import PasswordLoginForm from '$lib/features/auth/components/PasswordLoginForm.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  const passwordEnabled = $derived(data.methods.methods.includes('password'));
  const passkeyEnabled = $derived(data.methods.methods.includes('passkey'));

  /** 同じサイト内のパスだけに戻す（オープンリダイレクト対策） */
  const redirectTarget = (): string => {
    const target = page.url.searchParams.get('redirect');
    return target?.startsWith('/') && !target.startsWith('//') ? target : '/';
  };

  const onsuccess = () => goto(redirectTarget(), { replace: true, refreshAll: true });
</script>

<svelte:head><title>ログイン</title></svelte:head>

<main class="mx-auto mt-[10vh] max-w-[420px] px-4">
  <Card title="ログイン" headingLevel={1}>
    {#if passwordEnabled}
      <PasswordLoginForm {onsuccess} />
    {/if}
    {#if passwordEnabled && passkeyEnabled}
      <Separator label="または" />
    {/if}
    {#if passkeyEnabled}
      <PasskeyLoginButton {onsuccess} />
    {/if}
    {#if data.methods.recoveryEnabled}
      <p class="text-center"><Link href="/recovery">ログインできない場合</Link></p>
    {/if}
    {#if data.methods.signup !== 'disabled'}
      <p class="text-center">
        アカウントがない場合は<Link href="/signup">アカウントを作成</Link>
      </p>
    {/if}
  </Card>
</main>
