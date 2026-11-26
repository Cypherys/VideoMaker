<script lang="ts">
  import AvatarSection from '$lib/features/settings/components/AvatarSection.svelte';
  import PasskeySection from '$lib/features/settings/components/PasskeySection.svelte';
  import PasswordSection from '$lib/features/settings/components/PasswordSection.svelte';
  import ProfileSection from '$lib/features/settings/components/ProfileSection.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head><title>マイページ</title></svelte:head>

<div class="stack">
  <h1>マイページ</h1>
  <ProfileSection me={data.me} verifiesEmail={data.methods.verifiesEmailChange} />
  <AvatarSection me={data.me} avatarId={data.avatarId} />
  {#if data.methods.methods.includes('password')}
    <PasswordSection hasPassword={data.me.hasPassword} minLength={data.methods.passwordPolicy.minLength} />
  {/if}
  {#if data.methods.methods.includes('passkey')}
    <PasskeySection passkeys={data.passkeys} />
  {/if}
</div>
