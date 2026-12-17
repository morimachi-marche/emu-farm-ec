import { describe, expect, it, vi } from "vitest";

// ログインの状態の Cookie の読み方と、2段階認証の手段(SCR-028)の「サイトに戻る」の先の決まり(基本設計書の AUTH-046)を確かめる。

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({ after: () => {} }));
vi.mock("next/navigation", () => ({ redirect: () => {} }));
vi.mock("@/modules/notification", () => ({ sendNotification: vi.fn() }));
vi.mock("@/modules/account", async () => {
  const cookie = await vi.importActual<
    typeof import("@/modules/account/login-cookie")
  >("@/modules/account/login-cookie");
  return { ...cookie };
});

import { pathAfterMethods, readLoginTokens } from "./login-flow";

type CookieStore = Parameters<typeof readLoginTokens>[0];

function cookieStore(values: Record<string, string>): CookieStore {
  return {
    get: (name: string) =>
      name in values ? { name, value: values[name] } : undefined,
  } as unknown as CookieStore;
}

describe("readLoginTokens", () => {
  it("2つのトークンがそろえば、両方を返す", () => {
    expect(
      readLoginTokens(
        cookieStore({
          login_access_token: "access",
          login_refresh_token: "refresh",
        }),
      ),
    ).toEqual({ accessToken: "access", refreshToken: "refresh" });
  });

  it.each([
    [{ login_access_token: "access" }],
    [{ login_refresh_token: "refresh" }],
    [{}],
  ])("どちらかが欠けていれば、null を返す(%o)", (values) => {
    expect(readLoginTokens(cookieStore(values))).toBeNull();
  });
});

describe("pathAfterMethods", () => {
  it("手段を持つ会員は、生産者の画面へ戻す(手段を持つ会員は、生産者の役割を持つ会員だけである)", () => {
    expect(pathAfterMethods("member", true)).toBe("/producer");
  });

  it("手段を持たない会員(2段階認証が要らない会員)は、注文の履歴へ戻す", () => {
    expect(pathAfterMethods("member", false)).toBe("/account/orders");
  });

  it("管理者は、管理者の画面へ戻す", () => {
    expect(pathAfterMethods("admin", true)).toBe("/admin");
  });
});
