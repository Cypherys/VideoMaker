# 開発用のイメージ（Debian bookworm、Node 22、ユーザー node は sudo 可）
FROM mcr.microsoft.com/devcontainers/javascript-node:1-22-bookworm

# 元のイメージの Node は更新が遅れるため、版を固定して置き換える（package.json の engines を満たす版）
COPY --from=node:22.23.5-bookworm-slim /usr/local/bin/node /usr/local/bin/node

# psql・createdb など（DB の中身の確認用）
RUN apt-get update \
  && apt-get install -y --no-install-recommends postgresql-client \
  && rm -rf /var/lib/apt/lists/*

# package.json の packageManager と同じ版の pnpm を使う
RUN npm uninstall -g pnpm yarn >/dev/null 2>&1 || true \
  && corepack enable \
  && su node -c "COREPACK_ENABLE_DOWNLOAD_PROMPT=0 corepack prepare pnpm@9.15.4 --activate"

# ストアは名前付きボリュームに置く（指定しないと、ワークスペースと別のファイルシステムのため
# リポジトリの直下に .pnpm-store が作られることがある）
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
  npm_config_store_dir=/home/node/.local/share/pnpm/store \
  npm_config_update_notifier=false

# 名前付きボリュームを node の所有で作らせる
RUN mkdir -p /home/node/.local/share/pnpm /home/node/.claude \
  && chown -R node:node /home/node/.local /home/node/.claude
