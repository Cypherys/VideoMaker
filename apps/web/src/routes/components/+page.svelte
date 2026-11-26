<script lang="ts">
  import Actions from '$lib/components/Actions.svelte';
  import Alert from '$lib/components/Alert.svelte';
  import Avatar from '$lib/components/Avatar.svelte';
  import BackLink from '$lib/components/BackLink.svelte';
  import Badge from '$lib/components/Badge.svelte';
  import Button from '$lib/components/Button.svelte';
  import Card from '$lib/components/Card.svelte';
  import Checkbox from '$lib/components/Checkbox.svelte';
  import ConfirmDialog from '$lib/components/ConfirmDialog.svelte';
  import CopyField from '$lib/components/CopyField.svelte';
  import Dialog from '$lib/components/Dialog.svelte';
  import EmptyState from '$lib/components/EmptyState.svelte';
  import FileButton from '$lib/components/FileButton.svelte';
  import JobProgress from '$lib/components/JobProgress.svelte';
  import Link from '$lib/components/Link.svelte';
  import LinkButton from '$lib/components/LinkButton.svelte';
  import Loading from '$lib/components/Loading.svelte';
  import Menu from '$lib/components/Menu.svelte';
  import Pagination from '$lib/components/Pagination.svelte';
  import RadioGroup from '$lib/components/RadioGroup.svelte';
  import Select from '$lib/components/Select.svelte';
  import Separator from '$lib/components/Separator.svelte';
  import Table from '$lib/components/Table.svelte';
  import Tabs from '$lib/components/Tabs.svelte';
  import TextField from '$lib/components/TextField.svelte';
  import Textarea from '$lib/components/Textarea.svelte';
  import { toasts } from '$lib/state/toast.svelte';

  // DESIGN.md 4 の部品の見本。部品を増やしたら、ここにも足す
  let text = $state('');
  let date = $state('');
  let long = $state('');
  let select = $state('a');
  let radio = $state('a');
  let checked = $state(true);
  let tab = $state('basic');
  let dialogOpen = $state(false);
  let confirmOpen = $state(false);

  const options = [
    { value: 'a', label: '選択肢 A' },
    { value: 'b', label: '選択肢 B' },
  ];
  // 終わった状態だけを見本にする（終わっていないとポーリングが始まるため）
  const job = {
    id: 'sample',
    queue: 'sample',
    retryCount: 0,
    createdAt: '2026-01-01T09:00:00.000Z',
    startedAt: '2026-01-01T09:00:00.000Z',
    completedAt: '2026-01-01T09:01:00.000Z',
  };
  const rows = [
    { id: 1, name: '項目 1', status: '有効' },
    { id: 2, name: '項目 2', status: '無効' },
  ];
</script>

<svelte:head><title>部品の見本</title></svelte:head>

<main class="mx-auto flex max-w-[1080px] flex-col gap-6 p-6">
  <div>
    <BackLink href="/" label="ホーム" />
    <h1 class="m-0">部品の見本</h1>
  </div>

  <Card title="画像とファイル">
    <div class="row">
      <Avatar name="見本" />
      <FileButton label="ファイルを選ぶ" accept="image/png" onselect={(f) => toasts.success(f.name)} />
    </div>
  </Card>

  <Card title="ボタン">
    <div class="row">
      <Button>primary</Button>
      <Button variant="secondary">secondary</Button>
      <Button variant="danger">danger</Button>
      <Button variant="ghost">ghost</Button>
      <Button loading>loading</Button>
      <Button disabled>disabled</Button>
      <LinkButton href="/components">LinkButton</LinkButton>
      <Menu label="メニューの見本" items={[{ label: '項目', onselect: () => toasts.success('選びました') }]} />
    </div>
  </Card>

  <Card title="入力">
    <TextField label="TextField" bind:value={text} hint="ヒント" />
    <TextField label="TextField（エラー）" bind:value={text} error="入力してください" />
    <TextField label="TextField（日付）" type="date" bind:value={date} />
    <Textarea label="Textarea" bind:value={long} />
    <Select label="Select" bind:value={select} {options} />
    <RadioGroup label="RadioGroup" bind:value={radio} {options} />
    <Checkbox label="Checkbox" bind:checked />
    <CopyField label="CopyField" value="https://example.com/" />
    <Actions>
      <Button variant="secondary">キャンセル</Button>
      <Button onclick={() => toasts.success('保存しました')}>保存</Button>
    </Actions>
  </Card>

  <Card title="状態と通知">
    <div class="row">
      <Badge kind="success">有効</Badge>
      <Badge kind="danger">失敗</Badge>
      <Badge kind="muted">無効</Badge>
      <Badge>既定</Badge>
    </div>
    <Alert kind="error">エラー</Alert>
    <Alert kind="success">成功</Alert>
    <Alert kind="info">お知らせ</Alert>
    <JobProgress job={{ ...job, state: 'completed', errorMessage: null }} dependency="app:components" />
    <JobProgress
      job={{ ...job, state: 'failed', retryCount: 2, errorMessage: '処理に失敗しました。' }}
      dependency="app:components"
    />
    <Loading />
    <EmptyState message="項目がありません。"><Button>項目を追加</Button></EmptyState>
    <Separator label="または" />
  </Card>

  <Card title="一覧とリンク">
    <p>文中の<Link href="/components">リンク</Link>の見本。</p>
    <Table
      columns={[
        { key: 'name', label: '名前' },
        { key: 'status', label: '状態' },
      ]}
      items={rows}
      getKey={(row) => row.id}
    >
      {#snippet cell(row, column)}
        {#if column.key === 'name'}<Link href="/components" variant="strong">{row.name}</Link>
        {:else}<Badge kind={row.status === '有効' ? 'success' : 'muted'}>{row.status}</Badge>{/if}
      {/snippet}
    </Table>
    <Pagination firstHref="/components" nextHref="/components" />
    <Tabs
      label="タブの見本"
      bind:value={tab}
      tabs={[
        { value: 'basic', label: '基本' },
        { value: 'history', label: '履歴' },
      ]}
    >
      {#snippet panel(value)}<p>{value === 'basic' ? '基本の内容' : '履歴の内容'}</p>{/snippet}
    </Tabs>
  </Card>

  <Card title="ダイアログ">
    <div class="row">
      <Button variant="secondary" onclick={() => (dialogOpen = true)}>Dialog を開く</Button>
      <Button variant="danger" onclick={() => (confirmOpen = true)}>項目を削除</Button>
    </div>
  </Card>
</main>

<Dialog bind:open={dialogOpen} title="Dialog">
  <p>短い作業に使います。</p>
  <Actions><Button variant="secondary" onclick={() => (dialogOpen = false)}>閉じる</Button></Actions>
</Dialog>
<ConfirmDialog
  bind:open={confirmOpen}
  title="項目を削除しますか"
  message="元に戻せません。"
  confirmLabel="削除"
  onconfirm={() => toasts.success('削除しました')}
/>
