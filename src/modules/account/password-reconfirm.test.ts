import { AuthApiError, type AuthError } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";

import {
  type ReconfirmDeps,
  reconfirmPassword,
  type SignedInAccount,
} from "./password-reconfirm";

// パスワードの確かめ直し(2段階認証の手段の追加と削除、会員の退会、管理者の操作で使う)を、Supabase の認証を置き換えて確かめる。

type Db = ReconfirmDeps["db"];

const account: SignedInAccount = {
  sessionId: "session-1",
  authUserId: "user-1",
  email: "member@example.com",
  emailKey: "\\x01",
  accountKind: "member",
};

type SignInResult =
  | { data: { user: { id: string }; session: { access_token: string } } }
  | { error: AuthError };

function setUp(result: SignInResult) {
  const signOut = vi.fn(async () => ({ error: null }));
  const rpc = vi.fn(async () => ({ data: null, error: null }));
  const deps = {
    createAuthClient: () =>
      ({
        auth: {
          signInWithPassword: async () =>
            "error" in result
              ? { data: { user: null, session: null }, error: result.error }
              : { data: result.data, error: null },
          admin: { signOut },
        },
      }) as unknown as Db,
    db: { rpc } as unknown as Db,
    createUserClient: () => {
      throw new Error("使わない");
    },
    linkTokenSecret: "unused",
  } satisfies ReconfirmDeps;
  return { deps, signOut, rpc };
}

describe("reconfirmPassword", () => {
  it("確かめ直しで別のアカウントにログインしたときは、例外を投げ、ログインの状態を終わらせ、成功として記録しない", async () => {
    const { deps, signOut, rpc } = setUp({
      data: {
        user: { id: "user-2" },
        session: { access_token: "other-access" },
      },
    });

    await expect(reconfirmPassword(deps, account, "password")).rejects.toThrow(
      "別のアカウント",
    );
    expect(signOut).toHaveBeenCalledWith("other-access", "local");
    expect(rpc).not.toHaveBeenCalled();
  });

  it("パスワードが違う(400)ときは、failed を返し、間違いを記録する", async () => {
    const { deps, rpc } = setUp({
      error: new AuthApiError("違う", 400, "invalid_credentials"),
    });

    expect(await reconfirmPassword(deps, account, "wrong")).toBe("failed");
    expect(rpc).toHaveBeenCalledWith("account_record_login_failure", {
      p_email_key: account.emailKey,
    });
  });

  it("パスワードの間違いでない誤り(500)は、例外を投げ、間違いとして記録しない", async () => {
    const error = new AuthApiError("失敗", 500, "unexpected_failure");
    const { deps, rpc } = setUp({ error });

    await expect(reconfirmPassword(deps, account, "password")).rejects.toBe(
      error,
    );
    expect(rpc).not.toHaveBeenCalled();
  });
});
