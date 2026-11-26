// 依存方向の検査（architecture.md 3.3、4.1）。`pnpm depcruise` で実行する。
const BE = '^apps/backend/src/';
const WEB = '^apps/web/src/';
// pnpm では実体のパス（node_modules/.pnpm/zod@x.y.z/node_modules/zod/）に解決される
const ZOD = ['^node_modules/zod/', '^node_modules/\\.pnpm/zod@[^/]+/node_modules/zod/'];

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },

    // ---- バックエンド ----
    {
      name: 'be-domain-is-pure',
      comment: 'domain は他の層にも外部ライブラリ（Node の組み込みも含む）にも依存しない',
      severity: 'error',
      from: { path: `${BE}domain/` },
      to: { pathNot: `${BE}domain/` },
    },
    {
      name: 'be-usecase-inner-only',
      comment:
        'usecase（port を含む）は domain と usecase だけに依存する。infrastructure・controller・handler・外部 SDK・Drizzle・query は不可',
      severity: 'error',
      from: { path: `${BE}usecase/` },
      to: { pathNot: [`${BE}domain/`, `${BE}usecase/`] },
    },
    {
      name: 'be-port-no-usecase-impl',
      comment: 'usecase/port は domain だけに依存する',
      severity: 'error',
      from: { path: `${BE}usecase/port/` },
      to: { path: `${BE}usecase/`, pathNot: `${BE}usecase/port/` },
    },
    {
      name: 'be-query-is-plain',
      comment: 'query はインターフェースと素の DTO 型だけ',
      severity: 'error',
      from: { path: `${BE}query/` },
      to: { pathNot: `${BE}query/` },
    },
    {
      name: 'be-input-no-infra',
      comment: 'controller / handler は infrastructure を直接使わない（di 経由で受け取る）',
      severity: 'error',
      from: { path: `${BE}(controller|handler)/` },
      to: { path: `${BE}(infrastructure|di|main|config)/` },
    },
    {
      name: 'be-infra-no-input',
      severity: 'error',
      from: { path: `${BE}infrastructure/` },
      to: { path: `${BE}(controller|handler|di|main)/` },
    },
    {
      name: 'be-config-zod-only',
      comment: 'config は zod だけに依存する',
      severity: 'error',
      from: { path: `${BE}config/` },
      to: { pathNot: [`${BE}config/`, ...ZOD] },
    },
    {
      name: 'shared-no-app',
      comment: 'packages/shared はアプリに依存しない',
      severity: 'error',
      from: { path: '^packages/shared/' },
      to: { path: '^apps/' },
    },

    // ---- フロントエンド ----
    {
      name: 'web-backend-type-only',
      comment: 'フロントエンドからバックエンドへの参照は import type だけ',
      severity: 'error',
      from: { path: WEB },
      to: { path: '^apps/backend/', dependencyTypesNot: ['type-only'] },
    },
    {
      name: 'web-utils-pure',
      severity: 'error',
      from: { path: `${WEB}lib/utils/` },
      to: { path: WEB, pathNot: `${WEB}lib/utils/` },
    },
    {
      name: 'web-components-generic',
      comment: 'lib/components は lib/utils だけに依存する',
      severity: 'error',
      from: { path: `${WEB}lib/components/` },
      to: { path: WEB, pathNot: [`${WEB}lib/components/`, `${WEB}lib/utils/`] },
    },
    {
      name: 'web-ui-wrapped',
      comment:
        'shadcn-svelte の部品（lib/components/ui）は lib/components のラッパーからだけ使う（docs/decisions.md）',
      severity: 'error',
      from: { path: WEB, pathNot: `${WEB}lib/components/` },
      // `$lib/.../index.js` のような .js 付きの import は解決されず、書いたままのパスで照合されるため、両方に合う形にする
      to: { path: 'lib/components/ui/|^\\$lib/components/ui/' },
    },
    {
      name: 'web-state',
      severity: 'error',
      from: { path: `${WEB}lib/state/` },
      to: { path: WEB, pathNot: [`${WEB}lib/state/`, `${WEB}lib/utils/`] },
    },
    {
      name: 'web-api',
      comment: 'lib/api は packages/shared とバックエンドの型だけに依存する',
      severity: 'error',
      from: { path: `${WEB}lib/api/` },
      to: { path: WEB, pathNot: `${WEB}lib/api/` },
    },
    {
      name: 'web-features-no-routes',
      severity: 'error',
      from: { path: `${WEB}lib/` },
      to: { path: `${WEB}routes/` },
    },
    {
      name: 'web-features-isolated',
      comment: 'features 同士で直接 import しない',
      severity: 'error',
      from: { path: `${WEB}lib/features/([^/]+)/` },
      to: { path: `${WEB}lib/features/`, pathNot: `${WEB}lib/features/$1/` },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: {
      path: [
        '\\.test\\.ts$',
        '\\.spec\\.ts$',
        '^apps/backend/test/',
        '^apps/web/e2e/',
        '\\.svelte-kit/',
      ],
    },
    tsPreCompilationDeps: true,
    combinedDependencies: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types', 'svelte'],
      extensions: ['.ts', '.js', '.svelte', '.json'],
    },
  },
};
