// フロントエンドの検査用。ルールは .dependency-cruiser.cjs にある。
// SvelteKit の tsconfig では $lib が解決されず、規則が効かないため、検査用の tsconfig を使う。
// tsconfig は絶対パスで渡す（相対パスだと tsconfig の extends を誤った場所から解決するため）。
const path = require('node:path');

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  extends: './.dependency-cruiser.cjs',
  options: {
    tsConfig: { fileName: path.join(__dirname, 'apps/web/tsconfig.depcruise.json') },
  },
};
