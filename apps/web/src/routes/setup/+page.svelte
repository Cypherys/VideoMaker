<script lang="ts">
  import SetupFlow from '$lib/features/setup/components/SetupFlow.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>アカウントの設定</title>
  <meta name="referrer" content="no-referrer" />
</svelte:head>

<main class="mx-auto mt-[6vh] max-w-[520px] px-4">
  <h1>アカウントの設定</h1>
  <SetupFlow methods={data.methods} />
</main>
