#!/usr/bin/env bash
# Dev Container の作成後に1回だけ実行する。
set -euo pipefail

cd "$(dirname "$0")/.."

# node_modules のボリュームは root の所有で作られるので、node に渡す
sudo chown node:node node_modules apps/backend/node_modules apps/web/node_modules framework/packages/shared/node_modules framework/packages/backend/node_modules framework/packages/web/node_modules

# .env がなければ .env.example から作り、暗号化の鍵を入れる（既存の .env は変えない）
if [ ! -f .env ]; then
  cp .env.example .env
  key="$(openssl rand -base64 32)"
  sed -i "s|^ENCRYPTION_KEY=$|ENCRYPTION_KEY=${key}|" .env
  echo ".env を作成しました（ENCRYPTION_KEY は生成済み）"
fi

pnpm install --frozen-lockfile 2>/dev/null || pnpm install

cat <<'MSG'

準備ができました。初回は次を実行してください:
  pnpm db:migrate
  pnpm cli create-admin --email admin@example.com --name 管理者
  pnpm dev             # http://localhost:5173
MSG
