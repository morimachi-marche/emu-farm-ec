import { expect, test } from "@playwright/test";

// すべての応答に付けるセキュリティのヘッダー(next.config.ts)。
// ヘッダーが消えたり弱められたりしても、画面は動き続けるため、ここで確かめる。
// 前もって作るページ(利用規約)、骨組みだけ前もって作るページ(ログイン、管理者の入口)、トップページで確かめる。
for (const path of ["/", "/login", "/admin/login", "/terms"]) {
  test(`${path} の応答に、セキュリティのヘッダーが付く`, async ({
    request,
  }) => {
    const response = await request.get(path);
    const headers = response.headers();

    expect(headers["strict-transport-security"]).toBe(
      "max-age=63072000; includeSubDomains",
    );
    // ほかのサイトの枠の中に、このサイトのページを入れさせない(クリックジャッキングの対策)。
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");

    // 止める形で出す。違反を知らせるだけの形(Report-Only)に戻っていないことも確かめる。
    expect(headers["content-security-policy-report-only"]).toBeUndefined();
    const policy = headers["content-security-policy"] ?? "";
    const directives = policy.split("; ");
    expect(directives).toContain("default-src 'self'");
    expect(directives).toContain("frame-ancestors 'none'");
    expect(directives).toContain("object-src 'none'");
    expect(directives).toContain("base-uri 'self'");
    expect(directives).toContain("form-action 'self'");
    // スクリプトを読み込める外のサイトは、Stripe の2つだけにする。
    expect(directives).toContain(
      "script-src 'self' 'unsafe-inline' https://connect-js.stripe.com https://js.stripe.com",
    );
  });
}
