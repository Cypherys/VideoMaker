# App（雛形）

`docs/architecture.md` に沿った、機能に依存しない雛形。機能の仕様は `docs/spec.md`、実装時の判断は `docs/decisions.md` に書く。新しいアプリの始め方と雛形の更新の取り込み方は `docs/template.md`、雛形の変更履歴は `CHANGELOG.md`。

- フロントエンド: Svelte 5 + SvelteKit（SPA、adapter-static） — `apps/web`
- バックエンド: Hono（HTTP API・worker・CLI） — `apps/backend`
- 共有: DTO・zod スキーマ・エラーコード — `framework/packages/shared`
- DB: PostgreSQL + Drizzle、ジョブ: pg-boss

フレームワーク（基盤・認証・ユーザー管理とその画面）は、サブモジュールの `framework/`（`git@github.com:Cypherys/framework.git`）にある。

```sh
git clone --recurse-submodules <このリポジトリ>
# clone 済みでサブモジュールが空なら
git submodule update --init
```

- CI はサブモジュールを取得するため、`framework` リポジトリを読めるトークンを Secrets の `FRAMEWORK_READ_TOKEN` に登録する

## 必要なもの

- Docker（Docker Compose v2）
- Dev Container を使う場合: VS Code と拡張機能「Dev Containers」（Node・pnpm はコンテナの中に入るので、ホストには入れない）
- ホストで直接動かす場合: Node.js 22.18 以上、pnpm 9（`corepack enable` で `packageManager` の版が使われる）

## Dev Container で始める（推奨）

1. VS Code でこのフォルダーを開き、コマンドパレットから「Dev Containers: Reopen in Container」を実行する
   - 初回は `.env` が `.env.example` から作られ（`ENCRYPTION_KEY` は生成済み）、`pnpm install` が実行される
   - db（PostgreSQL）も一緒に起動する。テスト用 DB（`app_test`）も作られているので、`pnpm test:db` がそのまま使える
2. コンテナの中のターミナルで実行する:

```sh
pnpm db:migrate
pnpm cli create-admin --email admin@example.com --name 管理者
pnpm dev             # ホストのブラウザで http://localhost:5173 を開く（ポートは VS Code が転送する）
```

- DB のユーザー名・パスワードは `.env.example` の値に合わせてある。変える場合は `.devcontainer/.env` に `APP_DB_PASSWORD` などを書き、ルートの `.env` の `DATABASE_URL` も合わせる（db のデータボリュームを消して作り直す）。
- node_modules はコンテナ内のボリュームに置いている（Windows のドライブ越しだと tsx の起動に約 30 秒かかるため）。ホストの node_modules とは別物で、ホストの VS Code の型チェックなどはコンテナに接続した状態で使う。
- Windows のドライブではファイルの変更通知が届かないので、tsx watch と Vite はポーリングで監視する（`CHOKIDAR_USEPOLLING`）。リポジトリを WSL や Linux に置く場合は `.devcontainer/.env` に `CHOKIDAR_USEPOLLING=false` と書くとよい。
- Claude Code の設定・ログイン・会話の履歴（`~/.claude`）はボリューム `claude-config` に置くので、コンテナを作り直しても残る。
- 本番相当の構成（下記の `docker compose up`）は、コンテナの中ではなくホストのターミナルで実行する。
- Playwright を使う場合は、コンテナの中で一度 `pnpm --filter @app/web exec playwright install --with-deps chromium` を実行する。

## ホストで直接動かす場合の初回のセットアップ

```sh
corepack enable
pnpm install

cp .env.example .env
# .env を編集する
#   - POSTGRES_SUPERUSER_PASSWORD / APP_DB_PASSWORD を変える（DATABASE_URL のパスワードも合わせる）
#   - ENCRYPTION_KEY を設定する:  openssl rand -base64 32

# 開発用に db だけを起動する（ポートは 127.0.0.1 にだけ公開）
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d db

pnpm db:migrate

# 最初の管理者を作る。表示された設定用 URL をブラウザで開き、パスワードかパスキーを設定する
pnpm cli create-admin --email admin@example.com --name 管理者
```

## 開発

```sh
pnpm dev        # api・worker（tsx watch）と Vite の開発サーバーを起動
```

ブラウザで http://localhost:5173 を開く。Vite の開発サーバーが `/api` をバックエンド（127.0.0.1:3000）に転送するので、フロントエンドと API は同じオリジンになる。

| コマンド | 内容 |
|---|---|
| `pnpm lint` | Biome（lint・format の確認）と dependency-cruiser（依存方向の検査） |
| `pnpm lint:fix` | 自動修正 |
| `pnpm typecheck` | TypeScript と svelte-check |
| `pnpm test` | 単体テスト（DB・外部 API を使わない） |
| `pnpm test:db` | repository / query のテスト（`TEST_DATABASE_URL` の DB を使う） |
| `pnpm --filter @app/web test:e2e` | Playwright（バックエンドと DB を起動しておく。DB に利用者が残る） |
| `pnpm db:generate` | スキーマからマイグレーションの SQL を生成 |
| `pnpm db:migrate` | マイグレーションを適用 |
| `pnpm cli <command>` | 管理用コマンド（下記） |
| `pnpm audit` | 脆弱性の検査 |

テスト用 DB は一度だけ作っておく（アプリのユーザーは DB を作る権限を持たないため、スーパーユーザーで作る）:

```sh
docker compose exec db createdb -U postgres -O app app_test
```

### 管理用コマンド

```sh
pnpm cli db:migrate
pnpm cli create-admin --email <email> --name <表示名>
pnpm cli issue-setup-link --email <email> --purpose reset_password   # または reset_passkey
pnpm cli send-test-mail --email <email>   # 送信は worker が行う（worker の起動が必要）
```

Docker Compose の構成では `docker compose run --rm api node dist/cli.js <command> ...` で実行する。

## 本番相当の構成（Docker Compose）

```sh
docker compose up -d --build
```

- 起動順: `db`（ヘルスチェック）→ `migrate`（マイグレーションを適用して終了）→ `api`・`worker` → `web`
- `web` は http://127.0.0.1:8080 にだけ公開する（外部に公開する場合は機能仕様で定め、HTTPS のリバースプロキシを前に置き、`SESSION_COOKIE_SECURE=true` にする）
- `db` のポートはホストに公開しない
- ログはコンテナの標準出力（json-file ドライバーでローテーション）
- アップロードされたファイルなどは共有ボリューム `app-storage`（`/data/storage`）に置く
- `.env` の `COMPOSE_APP_BASE_URL` / `COMPOSE_ALLOWED_ORIGINS` を、利用者がブラウザで開く URL に合わせる

外部に公開するサーバーへの導入、更新、監視は `docs/operations.md`。

## バックアップと復元

```sh
scripts/backup.sh                 # ./backups/<日時>/ に db.dump と storage.tar.gz を作る
scripts/restore.sh backups/<日時>  # web・api・worker を止めて DB と共有ボリュームを置き換え、起動し直す
```

- 定期的に実行する場合は、ホストの cron などから `scripts/backup.sh` を呼び、出力先を別のディスクやストレージに置く。
- 復元の手順は、定期的に別の環境で試しておく。

## 有料 API を実際に呼ぶ確認（手動）

自動テストでは外部 API を呼ばない（9章）。gateway を追加したら、ここに手動の確認手順を書く。

1. `.env` に本番とは別の API キーを設定する（利用上限を低くしたものを使う）
2. `RAW_RESPONSE_SAVE=true` にして、生データを `storage/raw-responses/` に保存する
3. gateway ごとの確認手順
   - SMTP: `.env` に `MAIL_TRANSPORT=smtp` と `SMTP_*`、`MAIL_FROM_*` を設定して api と worker を起動し直し、`pnpm cli send-test-mail --email <自分のアドレス>` を実行する。worker のログに `mail sent` が出て、メールが届くことを確かめる
4. 確認が終わったら API キーを `.env` から消す

## ディレクトリ構成

```
apps/backend/src/
  controller/   Hono のハンドラーとミドルウェア（入力側）
  handler/      pg-boss のジョブハンドラー（入力側）
  usecase/      1つの操作の手順。port/ に外部に求める機能のインターフェース
  domain/       エンティティ、業務ルール、エラー型（外部ライブラリ不可）
  query/        読み取り専用のインターフェースと DTO 型
  infrastructure/ port と query の実装（Drizzle、pg-boss、pino、argon2、SimpleWebAuthn など）
  config/       環境変数の検証
  di/           composition root（api、worker、CLI）
  main/         エントリポイント
apps/web/src/
  routes/       画面と load
  lib/api/      hc クライアント、エラーの変換、401 の共通処理
  lib/features/ 機能ごとの UI と状態（auth、setup、users、settings、jobs）
  lib/components/ 機能に依存しない UI 部品
  lib/state/    アプリ全体の状態（トースト）
  lib/utils/    機能に依存しない関数（ポーリング、フォームの検証、WebAuthn）
```

新しい機能は、ユーザー管理（`controller/routes/users.ts` → `usecase/user/*` → `domain/user/user.ts`、`query/user-query.ts`、`lib/features/users`）の書き方に揃える。
