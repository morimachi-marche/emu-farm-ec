import type { NextConfig } from "next";

// Content Security Policy(XSS、クリックジャッキング、外のサイトへの送信の対策)。
// nonce は使わない。ページの骨組みを前もって作るため(cacheComponents)、骨組みのスクリプトに nonce が付かず、
// nonce の形では、ページが動かなくなる(Next.js の公式ページ「Content Security Policy」の「Without Nonces」)。
// そのため script-src に 'unsafe-inline' を許す。React の無害化を通さない書き方は、ESLint で禁じている。
// Stripe の部品(Connect embedded components)に要る許可は、Stripe の公式ページ「Integration security guide」のとおり。
// 開発のときだけ、React がエラーの表示に使う eval を許す(本番では使わない)。
// upgrade-insecure-requests は、Vercel の上でビルドしたときだけ付ける。手元と CI の E2E テストは、
// http://localhost で動かすため、付けると、ブラウザーがページのファイルを https で読みに行くことがある。
// VERCEL は、Vercel がビルドのときに設定する値である(Vercel の公式ページ「System environment variables」)。
const isDevelopment = process.env.NODE_ENV === "development";
const isOnVercel = Boolean(process.env.VERCEL);
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""} https://connect-js.stripe.com https://js.stripe.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://*.stripe.com",
  "font-src 'self'",
  "connect-src 'self' https://api.stripe.com",
  "frame-src https://connect-js.stripe.com https://js.stripe.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isOnVercel ? ["upgrade-insecure-requests"] : []),
].join("; ");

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
          // まず、止めずに違反をブラウザーのコンソールに出すだけの形(Report-Only)で出す。
          // BotID(Vercel の上でだけ動く)と Stripe の部品が、この決まりの下で動くことを、検証の環境で確かめてから、
          // Content-Security-Policy に変える(Issue #383)。枠への埋め込みは、その間も X-Frame-Options が止める。
          {
            key: "Content-Security-Policy-Report-Only",
            value: contentSecurityPolicy,
          },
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
