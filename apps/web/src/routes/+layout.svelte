<script lang="ts">
  import '../app.css';
  import type { Snippet } from 'svelte';
  import Toasts from '$lib/components/Toasts.svelte';
  import { toasts } from '$lib/state/toast.svelte';

  let { children }: { children: Snippet } = $props();
</script>

{@render children()}
<Toasts items={toasts.items} ondismiss={(id) => toasts.dismiss(id)} />
