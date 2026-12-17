import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// 手段を登録するためのリンクを開いた画面のログイン(logInForEnrollment)の決まりを確かめる(FR-247、FR-248、AUTH-012)。
// パスワードの確かめとリンクの確かめは、それぞれのモジュールのテストで確かめる。ここでは、それらを置き換え、
// リンクが指すアカウントと、パスワードでログインしたアカウントを突き合わせる決まりだけを確かめる。

const mocks = vi.hoisted(() => ({
  logIn: vi.fn(),
  logOut: vi.fn(),
  checkEnrollmentLink: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({}) }));
vi.mock("@/lib/supabase/auth", () => ({ createAuthClient: () => ({}) }));
vi.mock("@/lib/supabase/user", () => ({ createUserClient: () => ({}) }));
vi.mock("./login", async () => ({
  ...(await vi.importActual<typeof import("./login")>("./login")),
  logIn: mocks.logIn,
  logOut: mocks.logOut,
}));
vi.mock("./second-factor", async () => ({
  ...(await vi.importActual<typeof import("./second-factor")>(
    "./second-factor",
  )),
  checkEnrollmentLink: mocks.checkEnrollmentLink,
}));

import { logInForEnrollment } from "./index";

// sub に、Supabase の認証のアカウントの ID を持つアクセストークン(署名は確かめないため、形だけそろえる)。
function accessTokenOf(authUserId: string): string {
  const payload = Buffer.from(JSON.stringify({ sub: authUserId })).toString(
    "base64url",
  );
  return `header.${payload}.signature`;
}

const input = {
  email: "seller@example.com",
  password: "pw",
  resetMarker: null,
};

function loggedInAs(authUserId: string) {
  return {
    status: "logged_in",
    tokens: { accessToken: accessTokenOf(authUserId), refreshToken: "refresh" },
    resetMarkerUsed: false,
    secondFactor: "enroll",
    enrollmentLink: { status: "not_sent" },
  };
}

beforeEach(() => {
  // ログインの道具を作るときに読む値。ここでは使わないため、形だけそろえる。
  vi.stubEnv("LINK_TOKEN_SECRET", "test-link-token-secret-0123456789abcdef");
  mocks.logIn.mockReset();
  mocks.logOut.mockReset();
  mocks.checkEnrollmentLink.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("logInForEnrollment", () => {
  it("リンクが使えないときは、パスワードを確かめずに link_unusable を返す(FR-247)", async () => {
    mocks.checkEnrollmentLink.mockResolvedValue({ status: "unusable" });

    expect(await logInForEnrollment(input, "link", "203.0.113.7")).toEqual({
      status: "link_unusable",
    });
    expect(mocks.checkEnrollmentLink).toHaveBeenCalledWith(
      expect.anything(),
      "link",
    );
    expect(mocks.logIn).not.toHaveBeenCalled();
  });

  it.each(["member", "admin"] as const)(
    "リンクが指すアカウントの入口(%s)で、リンクから来たログインとして確かめ、同じアカウントならその結果を返す(FR-248)",
    async (accountKind) => {
      mocks.checkEnrollmentLink.mockResolvedValue({
        status: "usable",
        authUserId: "user-1",
        accountKind,
      });
      const result = loggedInAs("user-1");
      mocks.logIn.mockResolvedValue(result);

      expect(await logInForEnrollment(input, "link", "203.0.113.7")).toEqual(
        result,
      );
      expect(mocks.logIn).toHaveBeenCalledWith(
        expect.anything(),
        { ...input, fromEnrollmentLink: true },
        accountKind,
      );
      expect(mocks.logOut).not.toHaveBeenCalled();
    },
  );

  it("リンクと違うアカウントでログインしたときは、そのログインの状態を終わらせ、パスワードの間違いと同じ結果を返す(FR-247、AUTH-012)", async () => {
    mocks.checkEnrollmentLink.mockResolvedValue({
      status: "usable",
      authUserId: "user-1",
      accountKind: "member",
    });
    const result = loggedInAs("user-2");
    mocks.logIn.mockResolvedValue(result);

    expect(await logInForEnrollment(input, "link", "203.0.113.7")).toEqual({
      status: "failed",
    });
    expect(mocks.logOut).toHaveBeenCalledWith(
      expect.anything(),
      result.tokens.accessToken,
    );
  });

  it.each(["failed", "rate_limited", "locked"] as const)(
    "パスワードを確かめられなかったとき(%s)は、その結果を返す",
    async (status) => {
      mocks.checkEnrollmentLink.mockResolvedValue({
        status: "usable",
        authUserId: "user-1",
        accountKind: "member",
      });
      mocks.logIn.mockResolvedValue({ status });

      expect(await logInForEnrollment(input, "link", "203.0.113.7")).toEqual({
        status,
      });
      expect(mocks.logOut).not.toHaveBeenCalled();
    },
  );
});
