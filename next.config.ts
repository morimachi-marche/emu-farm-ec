import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // next dev が AGENTS.md に追記するのを止める(作業の手引きは、このリポジトリで書く)
  agentRules: false,
  // データの読み取りは、リクエストのたびに動かす。使い回すのは、"use cache" と書いたところだけにする
  // (基本設計書の OPS-001)。Next.js の公式の文書のとおり、2つを一緒に設定する
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // すべての応答に付けるセキュリティのヘッダー。
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // HTTPS だけで開かせる。2年は、ブラウザーの事前登録の一覧(HSTS preload)が求める長さである。
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          // ほかのサイトの枠(iframe)の中に、このサイトのページを入れさせない(クリックジャッキングの対策)。
          { key: "X-Frame-Options", value: "DENY" },
          // 応答の種類を、ブラウザーに推測させない。
          { key: "X-Content-Type-Options", value: "nosniff" },
          // ほかのサイトへ移るときに、このサイトのページの URL のパスと問い合わせの部分を送らない。
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
