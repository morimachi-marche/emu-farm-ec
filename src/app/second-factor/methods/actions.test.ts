import { beforeEach, describe, expect, it, vi } from "vitest";

// 入口は、入力を確かめ、モジュールを呼ぶだけである(SYS-050)。手段の追加と削除の処理は、モジュールの結合テスト
// (tests/integration/second-factor-methods.test.ts)で確かめる。ここでは、モジュールと Next.js の Cookie を置き換え、
// 手段の画面(SCR-028)の、最初の登録の入口と、ログインを終えた人の入口の決まりを確かめる。
// コードが合うと、前のリフレッシュトークンは使えなくなるため、結果に tokens があれば、失敗の結果でも Cookie に書く(議事録_2026_1202)。

const mocks = vi.hoisted(() => ({
  isHumanRequest: vi.fn(),
  logInForEnrollment: vi.fn(),
  logOut: vi.fn(),
  startEnrollment: vi.fn(),
  finishEnrollment: vi.fn(),
  reauthenticateForAddition: vi.fn(),
  startAddition: vi.fn(),
  finishAddition: vi.fn(),
  removeSecondFactor: vi.fn(),
  sendNotification: vi.fn(),
  cookies: new Map<string, { value: string; options: unknown }>(),
  deleted: [] as { name: string; path?: string }[],
}));

vi.mock("server-only", () => ({}));
vi.mock("next/server", () => ({
  // 応答のあとに行う処理は、すぐに行う。
  after: (task: () => Promise<void>) => {
    void task();
  },
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const cookie = mocks.cookies.get(name);
      return cookie ? { name, value: cookie.value } : undefined;
    },
    set: (name: string, value: string, options: unknown) => {
      mocks.cookies.set(name, { value, options });
    },
    delete: (cookie: { name: string; path?: string }) => {
      mocks.deleted.push(cookie);
      mocks.cookies.delete(cookie.name);
    },
  }),
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }),
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));
vi.mock("@/lib/bot-check", () => ({
  isHumanRequest: mocks.isHumanRequest,
}));
vi.mock("@/modules/notification", () => ({
  sendNotification: mocks.sendNotification,
}));
vi.mock("@/modules/account", async () => {
  const cookie = await vi.importActual<
    typeof import("@/modules/account/login-cookie")
  >("@/modules/account/login-cookie");
  const throttle = await vi.importActual<
    typeof import("@/modules/account/login-throttle")
  >("@/modules/account/login-throttle");
  const registration = await vi.importActual<
    typeof import("@/modules/account/registration")
  >("@/modules/account/registration");
  return {
    ...cookie,
    normalizeEmail: registration.normalizeEmail,
    logInForEnrollment: mocks.logInForEnrollment,
    logOut: mocks.logOut,
    startEnrollment: mocks.startEnrollment,
    finishEnrollment: mocks.finishEnrollment,
    RESET_MARKER_COOKIE: throttle.RESET_MARKER_COOKIE,
    currentLoginCookieOptions: () =>
      cookie.loginCookieOptions({ appEnv: "production", onVercel: true }),
    reauthenticateForAddition: mocks.reauthenticateForAddition,
    startAddition: mocks.startAddition,
    finishAddition: mocks.finishAddition,
    removeSecondFactor: mocks.removeSecondFactor,
  };
});

import {
  submitAdditionFinish,
  submitAdditionStart,
  submitEnrollmentFinish,
  submitEnrollmentLogin,
  submitEnrollmentStart,
  submitReauthentication,
  submitRemoval,
} from "./actions";
import {
  initialAdditionFinishFormState,
  initialEnrollmentFinishFormState,
  initialEnrollmentLoginFormState,
  initialEnrollmentStartFormState,
  initialReauthenticationFormState,
  initialRemovalFormState,
} from "./state";

function form(fields: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }
  return formData;
}

const newTokens = { accessToken: "new-access", refreshToken: "new-refresh" };

function cookieValues() {
  return {
    accessToken: mocks.cookies.get("login_access_token")?.value,
    refreshToken: mocks.cookies.get("login_refresh_token")?.value,
  };
}

beforeEach(() => {
  mocks.isHumanRequest.mockReset();
  mocks.isHumanRequest.mockResolvedValue(true);
  mocks.logInForEnrollment.mockReset();
  mocks.logOut.mockReset();
  mocks.startEnrollment.mockReset();
  mocks.finishEnrollment.mockReset();
  mocks.reauthenticateForAddition.mockReset();
  mocks.startAddition.mockReset();
  mocks.finishAddition.mockReset();
  mocks.removeSecondFactor.mockReset();
  mocks.sendNotification.mockReset();
  mocks.cookies.clear();
  mocks.cookies.set("login_access_token", { value: "access", options: {} });
  mocks.cookies.set("login_refresh_token", { value: "refresh", options: {} });
  mocks.deleted.length = 0;
});

describe("人のブラウザからの送信と確かめられないとき", () => {
  it("どの入口も、モジュールを呼ばずに rejected を返す(AUTH-042、AUTH-044)", async () => {
    mocks.isHumanRequest.mockResolvedValue(false);
    const fields = form({
      factorId: "factor-1",
      password: "pw",
      code: "123456",
    });

    expect(
      await submitEnrollmentLogin(
        initialEnrollmentLoginFormState,
        form({ email: "Seller@Example.com", password: "pw", token: "link" }),
      ),
    ).toEqual({ status: "rejected", email: "Seller@Example.com" });
    expect(
      await submitEnrollmentStart(
        initialEnrollmentStartFormState,
        form({ token: "link" }),
      ),
    ).toEqual({ status: "rejected" });
    expect(
      await submitEnrollmentFinish(
        initialEnrollmentFinishFormState,
        form({ token: "link", factorId: "factor-1", code: "123456" }),
      ),
    ).toEqual({ status: "rejected" });
    expect(
      await submitReauthentication(initialReauthenticationFormState, fields),
    ).toEqual({ status: "rejected" });
    expect(await submitAdditionStart()).toEqual({ status: "rejected" });
    expect(
      await submitAdditionFinish(initialAdditionFinishFormState, fields),
    ).toEqual({ status: "rejected" });
    expect(await submitRemoval(initialRemovalFormState, fields)).toEqual({
      status: "rejected",
    });
    expect(mocks.logInForEnrollment).not.toHaveBeenCalled();
    expect(mocks.startEnrollment).not.toHaveBeenCalled();
    expect(mocks.finishEnrollment).not.toHaveBeenCalled();
    expect(mocks.reauthenticateForAddition).not.toHaveBeenCalled();
    expect(mocks.startAddition).not.toHaveBeenCalled();
    expect(mocks.finishAddition).not.toHaveBeenCalled();
    expect(mocks.removeSecondFactor).not.toHaveBeenCalled();
  });
});

describe("ログインの状態の Cookie がないとき", () => {
  it.each([
    ["access", undefined],
    [undefined, "refresh"],
  ])(
    "どちらかが欠けていれば(access=%s、refresh=%s)、モジュールを呼ばない",
    async (accessToken, refreshToken) => {
      mocks.cookies.clear();
      if (accessToken) {
        mocks.cookies.set("login_access_token", {
          value: accessToken,
          options: {},
        });
      }
      if (refreshToken) {
        mocks.cookies.set("login_refresh_token", {
          value: refreshToken,
          options: {},
        });
      }
      const fields = form({
        token: "link",
        factorId: "factor-1",
        password: "pw",
        code: "123456",
      });

      expect(
        await submitEnrollmentStart(initialEnrollmentStartFormState, fields),
      ).toEqual({ status: "not_pending" });
      expect(
        await submitEnrollmentFinish(initialEnrollmentFinishFormState, fields),
      ).toEqual({ status: "not_pending" });
      expect(await submitAdditionStart()).toEqual({ status: "not_signed_in" });
      expect(
        await submitAdditionFinish(initialAdditionFinishFormState, fields),
      ).toEqual({ status: "not_signed_in" });
      expect(await submitRemoval(initialRemovalFormState, fields)).toEqual({
        status: "not_signed_in",
      });
      expect(mocks.startEnrollment).not.toHaveBeenCalled();
      expect(mocks.finishEnrollment).not.toHaveBeenCalled();
      expect(mocks.startAddition).not.toHaveBeenCalled();
      expect(mocks.finishAddition).not.toHaveBeenCalled();
      expect(mocks.removeSecondFactor).not.toHaveBeenCalled();
    },
  );
});

describe("submitEnrollmentLogin", () => {
  it("メールアドレスかパスワードが空のときは、モジュールを呼ばずに invalid を返す", async () => {
    for (const fields of [
      { email: " ", password: "pw", token: "link" },
      { email: "seller@example.com", password: "", token: "link" },
    ]) {
      expect(
        await submitEnrollmentLogin(
          initialEnrollmentLoginFormState,
          form(fields),
        ),
      ).toEqual({ status: "invalid", email: fields.email });
    }
    expect(mocks.logInForEnrollment).not.toHaveBeenCalled();
  });

  it.each(["failed", "rate_limited", "locked", "link_unusable"] as const)(
    "パスワードを確かめられなかったとき(%s)は、Cookie を変えずに、その状態と入れたメールアドレスを返す",
    async (status) => {
      mocks.logInForEnrollment.mockResolvedValue({ status });

      expect(
        await submitEnrollmentLogin(
          initialEnrollmentLoginFormState,
          form({ email: "Seller@Example.com", password: "pw", token: "link" }),
        ),
      ).toEqual({ status, email: "Seller@Example.com" });
      expect(cookieValues()).toEqual({
        accessToken: "access",
        refreshToken: "refresh",
      });
      expect(mocks.logOut).not.toHaveBeenCalled();
    },
  );

  it("パスワードが合ったら、前のログインを終わらせてからトークンを置き、リンクの値を付けて同じページを開き直す(FR-247、AUTH-033)", async () => {
    mocks.logInForEnrollment.mockResolvedValue({
      status: "logged_in",
      tokens: newTokens,
      resetMarkerUsed: false,
      secondFactor: "enroll",
      enrollmentLink: { status: "not_sent" },
    });

    await expect(
      submitEnrollmentLogin(
        initialEnrollmentLoginFormState,
        form({
          email: " Seller@Example.com ",
          password: "pw",
          token: "a/b+c",
        }),
      ),
    ).rejects.toThrow(/^redirect:\/second-factor\/methods\?token=a%2Fb%2Bc$/);

    expect(mocks.logInForEnrollment).toHaveBeenCalledWith(
      { email: "seller@example.com", password: "pw", resetMarker: null },
      "a/b+c",
      "203.0.113.7",
    );
    expect(mocks.logOut).toHaveBeenCalledWith("access", "203.0.113.7");
    expect(cookieValues()).toEqual({
      accessToken: "new-access",
      refreshToken: "new-refresh",
    });
  });

  it("前のログインがないときは、ログアウトを呼ばずに、トークンを置く", async () => {
    mocks.cookies.clear();
    mocks.logInForEnrollment.mockResolvedValue({
      status: "logged_in",
      tokens: newTokens,
      resetMarkerUsed: false,
      secondFactor: "enroll",
      enrollmentLink: { status: "not_sent" },
    });

    await expect(
      submitEnrollmentLogin(
        initialEnrollmentLoginFormState,
        form({ email: "seller@example.com", password: "pw", token: "link" }),
      ),
    ).rejects.toThrow(/^redirect:\/second-factor\/methods\?token=link$/);
    expect(mocks.logOut).not.toHaveBeenCalled();
    expect(cookieValues().refreshToken).toBe("new-refresh");
  });
});

describe("submitEnrollmentStart", () => {
  it("この画面のログインの途中とリンクの値を渡し、モジュールの結果をそのまま返す(AUTH-017)", async () => {
    const started = {
      status: "started",
      factorId: "factor-1",
      qrCode: "data:image/svg+xml;base64,AAAA",
      secret: "SECRET",
    };
    mocks.startEnrollment.mockResolvedValue(started);

    expect(
      await submitEnrollmentStart(
        initialEnrollmentStartFormState,
        form({ token: "link" }),
      ),
    ).toEqual(started);
    expect(mocks.startEnrollment).toHaveBeenCalledWith(
      { accessToken: "access", refreshToken: "refresh" },
      "link",
      "203.0.113.7",
    );
  });
});

describe("submitEnrollmentFinish", () => {
  it("コードの空白を除いて渡し、合ったら、トークンを置き、印の Cookie を両方の入口のパスで消し、知らせを送って、手段の画面へ移る(AUTH-027、AUTH-029、FR-227)", async () => {
    mocks.finishEnrollment.mockResolvedValue({
      status: "verified",
      tokens: newTokens,
      accountKind: "member",
      notificationIds: ["notification-1"],
      resetMarkerUsed: true,
    });

    await expect(
      submitEnrollmentFinish(
        initialEnrollmentFinishFormState,
        form({ token: "link", factorId: "factor-1", code: " 123 456 " }),
      ),
    ).rejects.toThrow(/^redirect:\/second-factor\/methods$/);

    expect(mocks.finishEnrollment).toHaveBeenCalledWith(
      { accessToken: "access", refreshToken: "refresh" },
      "link",
      "factor-1",
      "123456",
      "203.0.113.7",
    );
    expect(cookieValues()).toEqual({
      accessToken: "new-access",
      refreshToken: "new-refresh",
    });
    expect(mocks.deleted).toEqual([
      { name: "password_reset_marker", path: "/login" },
      { name: "password_reset_marker", path: "/admin/login" },
    ]);
    expect(mocks.sendNotification).toHaveBeenCalledWith("notification-1");
  });

  it.each([
    ["rejected", "failed"],
    ["no_factor", "failed"],
    ["invalid_code", "invalid_code"],
    ["locked", "locked"],
    ["rate_limited", "rate_limited"],
    ["not_pending", "not_pending"],
    ["link_unusable", "link_unusable"],
  ] as const)(
    "登録を終えられなかったとき(%s)は、Cookie を変えず、知らせも送らずに、%s を返す",
    async (status, expected) => {
      mocks.finishEnrollment.mockResolvedValue({ status });

      expect(
        await submitEnrollmentFinish(
          initialEnrollmentFinishFormState,
          form({ token: "link", factorId: "factor-1", code: "123456" }),
        ),
      ).toEqual({ status: expected });
      expect(cookieValues()).toEqual({
        accessToken: "access",
        refreshToken: "refresh",
      });
      expect(mocks.deleted).toEqual([]);
      expect(mocks.sendNotification).not.toHaveBeenCalled();
    },
  );
});

describe("submitReauthentication", () => {
  it("コードの空白を除いて渡し、確かめ直しが通ったら、新しいトークンを置いて、手段の画面を開き直す(FR-251)", async () => {
    mocks.reauthenticateForAddition.mockResolvedValue({
      status: "reauthenticated",
      tokens: newTokens,
    });

    await expect(
      submitReauthentication(
        initialReauthenticationFormState,
        form({ password: "pw", code: "123 456" }),
      ),
    ).rejects.toThrow(/^redirect:\/second-factor\/methods$/);

    expect(mocks.reauthenticateForAddition).toHaveBeenCalledWith(
      { accessToken: "access", refreshToken: "refresh" },
      "pw",
      "123456",
      "203.0.113.7",
    );
    expect(cookieValues()).toEqual({
      accessToken: "new-access",
      refreshToken: "new-refresh",
    });
  });

  it("コードが合ったあとに失敗したとき(tokens がある)は、失敗の結果でも、新しいトークンを Cookie に書く", async () => {
    mocks.reauthenticateForAddition.mockResolvedValue({
      status: "not_signed_in",
      tokens: newTokens,
    });

    expect(
      await submitReauthentication(
        initialReauthenticationFormState,
        form({ password: "pw", code: "123456" }),
      ),
    ).toEqual({ status: "not_signed_in" });
    expect(cookieValues()).toEqual({
      accessToken: "new-access",
      refreshToken: "new-refresh",
    });
  });

  it("パスワードかコードが違うとき(tokens がない)は、Cookie を変えない", async () => {
    mocks.reauthenticateForAddition.mockResolvedValue({ status: "failed" });

    expect(
      await submitReauthentication(
        initialReauthenticationFormState,
        form({ password: "pw", code: "123456" }),
      ),
    ).toEqual({ status: "failed" });
    expect(cookieValues()).toEqual({
      accessToken: "access",
      refreshToken: "refresh",
    });
  });

  it.each(["locked", "rate_limited"] as const)(
    "止められたとき(%s)は、その状態を返す",
    async (status) => {
      mocks.reauthenticateForAddition.mockResolvedValue({ status });

      expect(
        await submitReauthentication(
          initialReauthenticationFormState,
          form({ password: "pw", code: "123456" }),
        ),
      ).toEqual({ status });
    },
  );

  it("ログインの状態の Cookie がないときは、モジュールを呼ばずに not_signed_in を返す", async () => {
    mocks.cookies.clear();

    expect(
      await submitReauthentication(
        initialReauthenticationFormState,
        form({ password: "pw", code: "123456" }),
      ),
    ).toEqual({ status: "not_signed_in" });
    expect(mocks.reauthenticateForAddition).not.toHaveBeenCalled();
  });
});

describe("submitAdditionStart", () => {
  it("この画面のログインの状態を渡し、モジュールの結果をそのまま返す(FR-226)", async () => {
    const started = {
      status: "started",
      factorId: "factor-2",
      qrCode: "data:image/svg+xml;base64,AAAA",
      secret: "SECRET",
    };
    mocks.startAddition.mockResolvedValue(started);

    expect(await submitAdditionStart()).toEqual(started);
    expect(mocks.startAddition).toHaveBeenCalledWith(
      { accessToken: "access", refreshToken: "refresh" },
      "203.0.113.7",
    );
  });
});

describe("submitAdditionFinish", () => {
  it("追加を終えたら、新しいトークンを置き、登録の知らせを送って、手段の画面を開き直す(FR-226、FR-228)", async () => {
    mocks.finishAddition.mockResolvedValue({
      status: "added",
      tokens: newTokens,
      notificationIds: ["notification-1"],
    });

    await expect(
      submitAdditionFinish(
        initialAdditionFinishFormState,
        form({ factorId: "factor-2", code: "123 456" }),
      ),
    ).rejects.toThrow(/^redirect:\/second-factor\/methods$/);

    expect(mocks.finishAddition).toHaveBeenCalledWith(
      { accessToken: "access", refreshToken: "refresh" },
      "factor-2",
      "123456",
      "203.0.113.7",
    );
    expect(cookieValues().refreshToken).toBe("new-refresh");
    expect(mocks.sendNotification).toHaveBeenCalledWith("notification-1");
  });

  it("手段は登録されたが、この画面のログインが消えていたとき(rejected)は、新しいトークンを書き、記録した知らせを送って、failed を返す", async () => {
    mocks.finishAddition.mockResolvedValue({
      status: "rejected",
      tokens: newTokens,
      notificationIds: ["notification-1"],
    });

    expect(
      await submitAdditionFinish(
        initialAdditionFinishFormState,
        form({ factorId: "factor-2", code: "123456" }),
      ),
    ).toEqual({ status: "failed" });
    expect(cookieValues().refreshToken).toBe("new-refresh");
    expect(mocks.sendNotification).toHaveBeenCalledWith("notification-1");
  });

  it.each([
    "invalid_code",
    "locked",
    "rate_limited",
    "reauthentication_required",
    "not_signed_in",
    "restart",
  ] as const)(
    "追加を終えられなかったとき(%s)は、Cookie を変えず、知らせも送らずに、その状態を返す",
    async (status) => {
      mocks.finishAddition.mockResolvedValue({ status });

      expect(
        await submitAdditionFinish(
          initialAdditionFinishFormState,
          form({ factorId: "factor-2", code: "123456" }),
        ),
      ).toEqual({ status });
      expect(cookieValues().refreshToken).toBe("refresh");
      expect(mocks.sendNotification).not.toHaveBeenCalled();
    },
  );
});

describe("submitRemoval", () => {
  it("消したら、新しいトークンを置き、削除の知らせを送って、手段の画面を開き直す(FR-228、FR-244、FR-250)", async () => {
    mocks.removeSecondFactor.mockResolvedValue({
      status: "removed",
      tokens: newTokens,
      notificationIds: ["notification-1"],
    });

    await expect(
      submitRemoval(
        initialRemovalFormState,
        form({ factorId: "factor-1", password: "pw", code: "123 456" }),
      ),
    ).rejects.toThrow(/^redirect:\/second-factor\/methods$/);

    expect(mocks.removeSecondFactor).toHaveBeenCalledWith(
      { accessToken: "access", refreshToken: "refresh" },
      "factor-1",
      "pw",
      "123456",
      "203.0.113.7",
    );
    expect(cookieValues().refreshToken).toBe("new-refresh");
    expect(mocks.sendNotification).toHaveBeenCalledWith("notification-1");
  });

  it.each(["rejected", "last_factor", "not_found"] as const)(
    "コードが合ったあとに消せなかったとき(%s)も、新しいトークンを Cookie に書き、知らせは送らない",
    async (status) => {
      mocks.removeSecondFactor.mockResolvedValue({ status, tokens: newTokens });

      expect(
        await submitRemoval(
          initialRemovalFormState,
          form({ factorId: "factor-1", password: "pw", code: "123456" }),
        ),
      ).toEqual({ status: status === "rejected" ? "failed" : status });
      expect(cookieValues()).toEqual({
        accessToken: "new-access",
        refreshToken: "new-refresh",
      });
      expect(mocks.sendNotification).not.toHaveBeenCalled();
    },
  );

  it.each(["locked", "rate_limited", "not_signed_in"] as const)(
    "止められたか、ログインの状態がないとき(%s)は、その状態を返す",
    async (status) => {
      mocks.removeSecondFactor.mockResolvedValue({ status });

      expect(
        await submitRemoval(
          initialRemovalFormState,
          form({ factorId: "factor-1", password: "pw", code: "123456" }),
        ),
      ).toEqual({ status });
    },
  );

  it("パスワードかコードが違うとき(tokens がない)は、Cookie を変えない", async () => {
    mocks.removeSecondFactor.mockResolvedValue({ status: "failed" });

    expect(
      await submitRemoval(
        initialRemovalFormState,
        form({ factorId: "factor-1", password: "pw", code: "123456" }),
      ),
    ).toEqual({ status: "failed" });
    expect(cookieValues().refreshToken).toBe("refresh");
  });
});
