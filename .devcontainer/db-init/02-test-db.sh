#!/bin/sh
# Dev Container 専用: pnpm test:db が使うテスト用 DB を作る（アプリのユーザーは DB を作る権限を持たないため）。
# データボリュームが空のとき（初回）だけ実行される。
set -eu

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  -v app_user="$APP_DB_USER" -v test_db="$APP_TEST_DB" <<'SQL'
CREATE DATABASE :"test_db" OWNER :"app_user";
SQL

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$APP_TEST_DB" \
  -v app_user="$APP_DB_USER" <<'SQL'
ALTER SCHEMA public OWNER TO :"app_user";
SQL
