# マイグレーション

`pnpm db:generate` で `src/infrastructure/db/schema.ts` から SQL を生成し、このディレクトリにコミットする。
生成された SQL は、適用前に必ず内容を確認すること（architecture.md 6.10）。

雛形の初期マイグレーションは生成済み。スキーマを変えたときに `pnpm db:generate` を実行する。
