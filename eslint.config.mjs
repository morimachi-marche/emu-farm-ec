import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // React の無害化を通さずに HTML を書き込む書き方を禁じる(XSS の対策)。
      // CSP は、ページの骨組みを前もって作るため、ページの中に書かれたスクリプトを止められない('unsafe-inline')。
      "react/no-danger": "error",
    },
  },
  // Prettier と競合するルールを無効にする。ほかの設定より後に置く。
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // 方式検証のコード。サイトのコードではない。
    "spikes/**",
    // Playwright の結果
    "test-results/**",
    "playwright-report/**",
    // テストのカバレッジの結果(html に JavaScript のファイルが含まれる)
    "coverage/**",
    // ミューテーションテストの結果と、作業用のフォルダー(失敗したときに残る。壊したコードのコピーが入る)
    "reports/**",
    ".stryker-tmp/**",
  ]),
]);

export default eslintConfig;
