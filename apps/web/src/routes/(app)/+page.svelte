<script lang="ts">
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head><title>ホーム</title></svelte:head>

<h1>ようこそ、{data.me.displayName} さん</h1>
<p class="muted">機能の画面は docs/spec.md に沿って (app) グループの下に追加してください。</p>
