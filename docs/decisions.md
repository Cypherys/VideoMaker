# 実装時の判断記録

architecture.md で「実装開始時に決めて記録する」とされた事項と、「推奨」から変えた事項・解釈が必要だった事項を記録する。

形式: 日付 / 判断 / 理由 / 影響

- 「雛形の判断」は雛形のリポジトリで書く。派生先では変えない（雛形の更新を取り込みやすくするため）
- 「アプリの判断」は派生先で書く。雛形の判断を変えた場合もここに書く（`docs/template.md`）

---

# アプリの判断

（派生先で追記する）

---

# 雛形の判断

## 2026-11-17 以降

### リンター・フォーマッター: Biome

- 理由: lint と format が1つのツールで済み、設定が少なく速い。
- 影響: `.svelte` ファイルは Biome の対象外（`biome.json` の ignore）。Svelte の型と記述の検査は `svelte-check`（`pnpm typecheck`）で行う。

### スタイリング: Tailwind CSS v4 + shadcn-svelte（`lib/components` のラッパー経由で使う）

- 以前は素の CSS（カスタムプロパティ + コンポーネントの `<style>`）だった。UI 部品をそろえて作る手間を減らすため、shadcn-svelte（Bits UI + Tailwind CSS）に変えた（2026-11-22）。
- shadcn-svelte の部品は CLI（`pnpm dlx shadcn-svelte@latest add <部品>`、`apps/web` で実行）で `apps/web/src/lib/components/ui/` にコピーする。設定は `apps/web/components.json`（スタイルは vega）。色・角丸・影はリポジトリ直下の `DESIGN.md` に合わせ、`app.css` とラッパーの class で shadcn の既定を上書きしている。
- features と routes からは `ui/` を直接使わず、`lib/components/*.svelte` のラッパー（`Button`、`TextField`、`Select`、`Dialog`、`Alert`、`CopyField`、`Toasts`、`Card`、`Table`、`Badge`、`Separator`、`Actions`、`Link`、`BackLink`、`NavLink`、`LinkButton`、`Menu` など。一覧は DESIGN.md 4）を使う。部品の差し替えや見た目の調整をラッパーに閉じ込めるため。dependency-cruiser のルール `web-ui-wrapped` で検査する。
- `ui/` は CLI が生成するコードなので Biome の対象外（`biome.json` の ignore）。手で直す場合も、CLI での更新で上書きされることに注意する。
- `cn()` などの補助は `lib/utils/cn.ts`（`components.json` の `aliases.utils`）。CLI の init がこのファイルを壊れた内容で生成したため、手で書き直している。
- テーマの色は `app.css` の `:root`（`--background`、`--primary` など）。以前の変数（`--color-*`、`--space-*`、`--radius`）と共通クラス（`.stack`、`.row`、`.muted`）は互換のため残している。`.card` と表の既定のスタイルは `Card` / `Table` に置き換えて削除した。features と routes では `<style>` を書かず、Tailwind のクラスを使う。
- `ui/dialog/dialog-overlay.svelte` は手で直している（背景のぼかしをやめ、`bg-blanket` にした。DESIGN.md でガラス風の表現を使わないため）。CLI で dialog を入れ直したら同じ変更をする。
- `Table` は列の定義（`columns`）とセルの中身の snippet（`cell(item, column)`）を受け取る汎用の形にしている。features から `ui/table` の部品を直接組み立てられないため。
- 依存方向の検査: `$lib/.../index.js` のような .js 付きの import は dependency-cruiser で解決されないため、`web-ui-wrapped` は書いたままのパスにも合う形にしている。

### 本番相当の構成でのフロントエンドの配信: nginx（`nginxinc/nginx-unprivileged`）

- 理由: root 以外のユーザーで動き、静的ファイルの配信と `/api` の転送を1つで行える。
- 影響: api は nginx の内側に置くので `TRUST_PROXY=true`。接続元 IP は、`X-Forwarded-For` の末尾から `TRUST_PROXY_HOPS`（既定 1）番目の値を使う。前に HTTPS のプロキシを置くと末尾はそのプロキシの IP になり、全員が同じ IP に見えてログインの回数制限を共有してしまうため、段数を設定できるようにした。

### バックエンドのビルド: tsup（esbuild）でバンドル、開発時は tsx

- 理由: import に拡張子を書かずに済み（`moduleResolution: Bundler`）、`packages/shared` を TypeScript のソースのまま取り込める。

### DB ドライバー: node-postgres（`pg`）

- 理由: pg-boss も `pg` を使うので揃える。

### マイグレーションの適用コマンドは CLI のサブコマンド（`node dist/cli.js db:migrate`）

- 理由: architecture.md 2章の「エントリポイントが3つ」に合わせる。`pnpm db:migrate` もこれを呼ぶ。
- pg-boss のスキーマの作成・キューの作成もこのコマンドで行い、api・worker の起動処理では行わない（pg-boss の `migrate: false`）。

### 開発時のみ db のポートを 127.0.0.1 に公開する（`docker-compose.dev.yml`）

- 理由: 開発時は api・worker・Vite をホストで動かし、ホットリロードを使うため。
- 影響: 本番相当の構成（`docker-compose.yml` のみ）では db のポートは公開しない（8章のとおり）。

### features から lib/state への依存を許可する

- 理由: 4.1 の表では features の依存先に lib/state がないが、lib/state は「複数の機能にまたがる UI の状態」（トースト通知など）であり、features と routes から使えないと役割を果たせないため。
- 影響: dependency-cruiser のルールでは features → lib/state を禁止していない。lib/components は lib/state に依存しない（トーストの表示部品は props で受け取る）。

### 設定用 URL のトークンは URL のフラグメント（`/setup#token=...`）に入れる

- 理由: フラグメントはサーバーに送られないので、リバースプロキシやバックエンドのアクセスログに残らない。画面は表示後に `history.replaceState` で URL からトークンを消す。トークンは本文（POST）でバックエンドに送る。

### セッションの最終操作日時の更新は一定間隔ごと（`SESSION_TOUCH_INTERVAL_SECONDS`、既定 60 秒）

- 理由: 毎リクエストの DB 書き込みを避けるため。最後の操作からの期限の精度はこの間隔分だけ粗くなる。

### UnitOfWork は Result の Err を返したらロールバックする

- 理由: 業務エラーで処理を打ち切ったときに、途中までの書き込みが残らないようにするため。一意制約違反で PostgreSQL のトランザクションが中断した場合も、Err を返せば安全に終われる。

### ユーザーの物理削除は usecase だけ用意し、API には登録しない

- 理由: 6.12 で「機能仕様で関連データの扱いを定めた場合のみ」とされているため。`usecase/user/delete-user.ts` を参照。

### パスキーのログインは discoverable credential（ユーザー名を入力しない方式）

- 理由: 登録時に `residentKey: 'required'` とし、ログイン時にメールアドレスの入力を不要にするため。総当たり対策の回数は、鍵が見つかる前は接続元 IP 単位、見つかった後はアカウント単位でも数える。
- パスワードが使えないユーザー（未設定、またはパスワード方式が無効）は、最後のパスキーを削除できない（ログイン手段がなくなるため）。

### 外部 API の 429 は「利用上限到達」（quota_exceeded）に分類し、gateway の中では再試行しない

- 理由: 短時間の再試行で回復しないことが多いため。必要ならジョブの再試行の方針で扱う。API ごとに `classifyStatus` で上書きできる。

### ジョブの失敗時に保存するメッセージは利用者向けのものだけ

- 理由: pg-boss は投げられたエラーを出力として保存し、状態の API はそれを返す。内部情報を画面に出さないよう、worker の共通処理で `JobFailure`（handler/define.ts）のメッセージか汎用のメッセージに置き換える。元のエラーはログに出す。
- 影響: 進捗率（何 % 完了したか）の仕組みは雛形に含めていない。必要になったら機能仕様で定める。

### worker の終了待ちの上限を超えたジョブは失敗扱いにして再試行に回す

- 理由: pg-boss の `fail` を呼ぶと、キューの再試行の方針に従って再実行される。ただし再試行回数を1回消費する。

### フロントエンドの CSP で `style-src 'unsafe-inline'` を許可する

- 理由: Svelte のコンポーネントの `style` 属性などのため。スクリプトは `'self'` と SvelteKit が出力するハッシュだけを許可する。外部のオリジンからの読み込みは許可しない。

### ログにメールアドレスと IP アドレスを出さない

- 理由: 6.7 の「個人情報を出さない」に合わせる。ユーザーはユーザー ID で特定する。

### pnpm 9 を使う（`packageManager: pnpm@9.15.4`）

- 理由: Dockerfile で使う `pnpm deploy` の挙動が pnpm 10 で変わったため。pnpm 10 に上げる場合は `inject-workspace-packages` の設定などを見直す。

### Hono RPC の型には無効な方式のルートも含める

- 理由: 有効な方式は実行時の設定で決まるため、型は全ルートを含め、実行時に無効な方式のルートだけを空のアプリに置き換えている（controller/app.ts の `mountIf`）。フロントエンドは `/api/auth/methods` の結果で表示を切り替える。

### packages/shared は TypeScript のソースのまま提供する

- 理由: ビルドの手順を増やさないため。バックエンドは tsup でバンドルし、フロントエンドは Vite が処理する。

### 開発環境は Dev Container を推奨する（`.devcontainer/`）

- 理由: ホストに Node などを入れずに済み、本番と同じ Linux で開発できるため。ホストで直接動かす手順も README に残す。
- dev コンテナは db とネットワークを共有する（`network_mode: service:db`）。`.env.example` の接続先（127.0.0.1:5432）をそのまま使えるようにするため。db のポートはホストに公開しない。
- テスト用 DB（`app_test`）は Dev Container 専用の初期化スクリプト（`.devcontainer/db-init/02-test-db.sh`）で作る。本番相当の構成では作らない。
- 改行コードは `.gitattributes` で LF に揃える（シェルスクリプトを Linux で実行するため）。
- node_modules（ルートと各パッケージ）は名前付きボリュームに置く。Windows のドライブ（9p）越しに読むと tsx の起動に約 30 秒かかったため（ボリュームにして約 4 秒）。
- Windows のドライブでは inotify が届かないので、`CHOKIDAR_USEPOLLING=true` を既定にする（tsx watch と Vite が使う chokidar がこの環境変数を読む）。

### テストのライブラリは Vitest 3

- 理由: Vitest 2 は Vite 6 と組み合わせると Svelte コンポーネントのテストで失敗する（CSS の前処理でエラーになる）ため。

### dependency-cruiser の設定はバックエンド用とフロントエンド用に分ける

- ルールは `.dependency-cruiser.cjs` に置き、`.dependency-cruiser.backend.cjs` / `.dependency-cruiser.web.cjs` がそれを `extends` して tsconfig を絶対パスで指定する。`--ts-config` に相対パスを渡すと、tsconfig の `extends` を誤った場所から解決するため。

### zod の既定のエラーメッセージを日本語にする（`packages/shared/src/zod-error-map.ts`）

- 理由: スキーマで個別に書いていない検証（必須の項目がない、など）のメッセージが英語のまま利用者に返っていたため。`@app/shared` を読み込むと `z.setErrorMap` が設定される（副作用あり）。

### dependency-cruiser の `.svelte` ファイルの検査

- `.svelte` からの import を解析するには、dependency-cruiser から `svelte` のコンパイラーを解決できる必要がある。解決できない環境では `.svelte` ファイル内の import は検査されない（`.ts` / `.svelte.ts` は検査される）。

### パスワードの最小文字数の下限を設定値に任せる（`PASSWORD_MIN_LENGTH` は 1 以上）

- 以前は config で 8 未満を受け付けなかった。開発環境で短いパスワード（例: `admin`）の管理者を使いたいという要望があったため、下限を 1 にした。
- 既定値（12）と `.env.example` は変えていない。本番では 12 以上を設定する（8 未満にしない）。

### 見た目の決まりは DESIGN.md（Google の DESIGN.md 形式）に書く

- 理由: 人と AI エージェントが同じ値・同じ決まりで画面を作れるようにするため。Atlassian の公式 DESIGN.md（考え方と構成だけを参考にした。ライセンスの記載がないため文章は写していない）と、SmartHR の DESIGN.md（awesome-design-md-jp、MIT。和文の文字組みと暖色系のグレー）を参考にした。
- 部品は CSS のレシピではなく「どのラッパーを import するか」と使い分けだけを書く。Atlassian の検証で、レシピを書くとエージェントが既存の部品を使わずに作り直す傾向があったため。
- ページの背景は白にし、まとまりは線で分ける（灰色の背景に白いカードを並べない）。本文は 14px。管理画面で表や一覧が多く、密度を優先したため。

### 自分のメールアドレスは誰でも変更できる（2026-11-23）

- 以前は admin だけが変更できた（architecture.md 6.12 の表も直した）。本人が変更できるようにしてほしいという要望のため。他の利用者の分とロールの変更は、これまでどおり admin だけ。
- 一意の検査とセッションの無効化は admin による変更と同じ規則（`applyUserPatch`）を使う。操作中のセッションも無効になるため、本人は新しいメールアドレスでログインし直す。
- 新しいアドレスの確認と本人確認は、後から加えた（下の「重要な操作の前の本人確認」「メールアドレスの変更の確認」）。

### 利用者が自分で登録できるようにする（2026-11-24）

- 要望により追加した。設定値 `SIGNUP_ENABLED` で有効にし、既定は無効（無効なら API を登録しない）。登録にはパスワードが必要なので、`AUTH_METHODS` に password がない場合は起動しない。
- ロールは必ず member。登録後は共通の処理でセッションを発行する。
- 大量の登録とメールアドレスの探索を防ぐため、接続元 IP ごとに試行回数を数える（成否によらない）。記録はログインの失敗回数と同じテーブルに、キーを分けて保存する。
- メールアドレスが使われている場合はその旨を返す。ログインと違い、登録では存在の有無を隠せない（メールを送らないため）。
- メールアドレスの持ち主の確認と管理者の承認はない（この時点ではメールを送る仕組みがなかったため）。外部に公開する場合は、どちらかを機能仕様で定める。

### メールの送信は SMTP（nodemailer）で、ジョブから送る（2026-11-24）

- 要望により追加した。特定のサービスに縛られないよう SMTP にした。SMTP は HTTP ではないため `gateway-client.ts` は使わず、`infrastructure/gateway/mail-sender.ts` に閉じ込める。
- 使う側は `requestMail`（`di/mail.ts`）でジョブ `mail-send` を登録し、worker が送る。登録はトランザクションに参加しないので、`uow.run` のあとに呼ぶ。
- 宛先と本文（1回限りのトークンを含みうる）は `Encryptor` で暗号化してからキューに置く。ログには宛先を出さず、SMTP のエラー文言（宛先を含みうる）も出さない。
- 再試行はキューの設定だけで行う。宛先・本文への 5xx は再試行せず、ジョブの結果を `rejected` にする。送信直後に worker が止まると二重に届くことがある（Message-ID は同じ）。
- `MAIL_TRANSPORT` は disabled（既定）・file（.eml に保存。本番では起動しない）・smtp。暗号化なしの接続では認証情報を設定できない。

### 依存の更新と、SvelteKit 3 への更新（2026-11-24）

- `pnpm audit` の指摘により drizzle-orm 0.45、zod 4、@hono/node-server 2 などに更新した。zod 4 では、変換の前の値に既定値を与えるときは `default` ではなく `prefault` を使う。
- SvelteKit の指摘（GHSA-3r8g-jcqq-3p5j など）を解消するため、SvelteKit 3、Vite 8、Vitest 5、TypeScript 6、dependency-cruiser 18 に更新し、Node を 22.18 以上にした。`auditConfig` の除外はなくした。
- `@esbuild-kit/core-utils`（drizzle-kit の依存）の古い esbuild は、`pnpm.overrides` で更新した。drizzle-kit が使わなくなったら外す。
- `$lib` は、shadcn-svelte の CLI と揃えるため別名として残した。SvelteKit の `alias` は非推奨で、実行時に警告が出る。次のメジャー版に上げるときに置き換える。
- ルートの `.env` の `NODE_ENV` を Vite が拾うと、本番ビルドが開発モードになる。`vite.config.ts` で無効にした。

### アプリの名前は `PUBLIC_APP_NAME`、置き換えは `scripts/init-app.mjs`（2026-11-24）

- `@app/*` のパッケージ名は変えない。内部だけの名前で、変えると雛形の差分を当てにくくなるため。

### 登録と再設定はメールの設定用 URL で行う（2026-11-24）

- 既存の設定用 URL を使う。URL を開けた人だけがログイン方法を設定できるので、メールアドレスの確認を兼ね、DB の変更も要らない。
- `SIGNUP_VERIFICATION` の既定は email。none はその場で登録する（他人のメールアドレスでも登録できる）。再設定は `ACCOUNT_RECOVERY_ENABLED`（既定は無効）。
- 登録の有無が応答の内容と時間から分からないよう、api は受付だけを行い、利用者の検索とメールはジョブ `account-mail` で行う。
- 未ログインの人が入力した表示名はメールに載せない。回数は IP ごとと宛先ごとに制限する。
- 期限内に登録を完了しなかった利用者は、定期ジョブが利用者ごと消す（種類 `signup` の設定用 URL で見分ける）。管理者が追加した利用者は消さない。

### 監査ログ（2026-11-24）

- 操作と同じトランザクションで `auditLogs.record` を呼ぶ。項目の名前だけを残し、値（個人情報・秘密情報）は残さない。
- 利用者を削除しても残すため外部キーにしない。保存期間は定めていない（機能仕様で定める）。ログインの成否は記録しない（通常のログにある）。

### shadcn-svelte の変種を `app.css` で定義する（2026-11-24）

- 部品は `data-checked:` などの変種を使うが、Bits UI は `data-state="checked"` を出す。定義がないと、選択の色やタブの並び、開閉のアニメーションが効かない。部品を足したら見本で確かめる。

### E2E テスト（2026-11-24）

- CLI で管理者を作るので、実行すると DB にデータが残る。E2E 用の DB で動かす（CI は専用の DB）。パスキーは Chromium の仮想の認証器を使う。

### dependency-cruiser で `$lib` を解決する（2026-11-24）

- `$lib` が解決されず、`$lib` 経由の import に規則が効いていなかった。検査用の `apps/web/tsconfig.depcruise.json` で解決する。
- TypeScript を対応外の版に上げると、何も検査せずに「違反なし」になる。更新したら、件数（modules）が 0 でないことと、わざと入れた違反が出ることを確かめる。

### 重要な操作の前の本人確認（2026-11-24）

- ログイン中の端末を触られただけでアカウントを乗っ取られないようにするため。対象は、メールアドレスの変更、パスキーの追加・削除、パスワードの初回の設定、管理者による利用者の追加・変更・無効化・有効化・設定用 URL の発行。
- `REAUTH_MAX_AGE_MINUTES`（既定 15 分）以内にログインしていなければ 403 `REAUTH_REQUIRED` を返す。ログインのたびに新しいセッションになるので、セッションの発行日時で判定する（DB の変更は不要）。
- 画面は本人確認のダイアログを出し、ログインの API で確認してから同じ操作を 1 回だけやり直す。別の人として確認された場合は続けない。総当たりの対策はログインと共通。

### メールアドレスの変更の確認（2026-11-25）

- 入力を誤ったアドレスに再設定のメールが届き、他人に乗っ取られるのを防ぐため。メールを送れる設定（`MAIL_TRANSPORT`）なら常に行い、別の設定値は設けない。送れない設定ではすぐに変える（この場合は再設定のメールも送れない）。
- URL を開くだけでは変えず、申し込んだ本人としてのログインを求める。URL を誤って受け取った人が、自分のアドレスに切り替えられないようにするため。
- 使われているアドレスかどうかは、確認するときまで明かさない（利用者がアドレスの有無を調べられないように）。
- 本人確認は申し込むときに済ませているので、確認の API では `requireRecentUser` を使わない。
- ログイン画面を経由する間、画面はトークンをメモリにだけ置く。再読み込みしたら、メールの URL を開き直す。
- 新しいアドレスは確認が済むか期限が切れるまで DB に平文で置く（利用者のメールアドレスと同じ扱い。定期ジョブが消す）。

### プロフィール画像（ファイルを受け取る実装例）（2026-11-25）

- multipart ではなく、本文をそのまま受け取る。フォームから送れない種類なので CSRF に使えず、解析の部品も要らない。SVG はスクリプトを含められるので許可しない。
- 置き換えのたびに新しい ID で保存し、DB を変えてから古いファイルを消す。途中で止まると、参照されないファイルが残ることがある。
- 画面で 256px の JPEG に描き直すので、撮影場所などの付加情報は残らない。API を直接使った場合は、サーバーでは取り除かない（画像処理の依存を増やさないため）。見られるのは本人と admin だけ。

### 監視（2026-11-25）

- Prometheus の形式を自前で出す（依存を増やさないため）。ラベルはメソッド・状態・キューだけで、パスや ID は入れない。
- 認証がないので API とは別のポートにし、既定は無効。

### SMTP のテスト（2026-11-25）

- 手元で待ち受けるサーバーに送る（外部には送らない）。STARTTLS と認証は、実際のサーバーで手動で確かめる。
