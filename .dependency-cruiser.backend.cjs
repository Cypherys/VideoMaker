// バックエンド（と packages/shared）の検査用。ルールは .dependency-cruiser.cjs にある。
// tsconfig は絶対パスで渡す（相対パスだと tsconfig の extends を誤った場所から解決するため）。
const path = require('node:path');

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  extends: './.dependency-cruiser.cjs',
  options: {
    tsConfig: { fileName: path.join(__dirname, 'apps/backend/tsconfig.json') },
  },
};
