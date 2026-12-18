"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { PasswordInput } from "@/components/password-input";

import { submitConsent } from "./actions";
import { InvitationMessage } from "./invitation-message";
import { type ConsentFormError, initialConsentFormState } from "./state";
import { buttonClass } from "@/components/button";
import { INPUT_CLASS } from "@/components/field";

// 招待への同意のフォーム(SCR-032。FR-002、FR-003、FR-212、FR-255)。リンクの値を hidden に入れ、入口を呼ぶ(AUTH-017)。
// hasMember は、ページを開いたときに、招待されたメールアドレスの会員がいたかである。いないときだけ、パスワードを決める欄と、
// 購入者向けの利用規約とプライバシーポリシーへの同意の欄を出す。
// 同意のチェックは、状態(useState)で持つ。誤りを返したときに、入れた値を消さないためである。パスワードは、入れ直してもらう。
// 入力欄の ID には、フォームごとの接頭辞を付ける。Next.js は、前に開いたページを見えない状態で残すため、
// ページをまたいで ID が重なると、ラベルが見えないページの入力欄を指すためである。
export function ConsentForm({
  token,
  email,
  hasMember,
  passwordMinLength,
}: {
  token: string;
  email: string;
  hasMember: boolean;
  passwordMinLength: number;
}) {
  const [state, formAction, pending] = useActionState(
    submitConsent,
    initialConsentFormState,
  );
  const returnedInput = state.status === "invalid" ? state.input : undefined;
  const [password, setPassword] = useState("");
  const [agreedToProducerTerms, setAgreedToProducerTerms] = useState(
    returnedInput?.agreedToProducerTerms ?? false,
  );
  const [agreedToBuyerTerms, setAgreedToBuyerTerms] = useState(
    returnedInput?.agreedToBuyerTerms ?? false,
  );

  if (state.status !== "idle" && state.status !== "invalid") {
    return <InvitationMessage status={state.status} />;
  }

  const errors = state.status === "invalid" ? state.errors : [];
  const passwordErrors = errors.filter(
    (error) => error === "password_too_short" || error === "password_too_long",
  );
  const termsError = errors.includes("terms_not_agreed");

  return (
    <form action={formAction} className="mt-6 space-y-5" noValidate>
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="newMember" value={String(!hasMember)} />

      <div className="space-y-2">
        <p>
          <span className="font-bold">{email}</span>{" "}
          に、森びととしての登録の招待が届いています。
        </p>
        {hasMember ? (
          <p>
            同意すると、このメールアドレスの会員のアカウントで、森びととして登録します。登録すると、このアカウントのログインはすべて終わります。次のログインで、2段階認証の設定を求めます。
          </p>
        ) : (
          <p>
            パスワードを決めて同意すると、このメールアドレスで会員のアカウントを作り、森びととして登録します。同じアカウントで、買い物もできます。ログインのときに、2段階認証の設定を求めます。
          </p>
        )}
      </div>

      {!hasMember && (
        <div className="space-y-1">
          <label
            htmlFor="producer-consent-password"
            className="block text-card font-bold"
          >
            パスワード
          </label>
          <PasswordInput
            id="producer-consent-password"
            name="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={passwordErrors.length > 0}
            aria-describedby={
              passwordErrors.length > 0
                ? "producer-consent-password-hint producer-consent-password-error"
                : "producer-consent-password-hint"
            }
            className={INPUT_CLASS}
          />
          <p
            id="producer-consent-password-hint"
            className="text-note text-text-muted"
          >
            {passwordMinLength}文字以上にしてください。
          </p>
          {passwordErrors.length > 0 && (
            <p
              id="producer-consent-password-error"
              className="text-note font-bold text-error"
            >
              {passwordErrors.map((error) => errorMessage(error)).join("")}
            </p>
          )}
        </div>
      )}

      <div className="space-y-2">
        {!hasMember && (
          <div className="flex items-start gap-2">
            <input
              id="producer-consent-agreedToBuyerTerms"
              name="agreedToBuyerTerms"
              type="checkbox"
              required
              checked={agreedToBuyerTerms}
              onChange={(event) => setAgreedToBuyerTerms(event.target.checked)}
              aria-invalid={termsError && !agreedToBuyerTerms}
              aria-describedby={
                termsError ? "producer-consent-terms-error" : undefined
              }
              className="mt-1 size-5 shrink-0 accent-brand"
            />
            <label htmlFor="producer-consent-agreedToBuyerTerms">
              <Link
                href="/terms"
                target="_blank"
                className="text-brand underline hover:text-brand-dark"
              >
                利用規約(購入者向け)
              </Link>
              と
              <Link
                href="/privacy"
                target="_blank"
                className="text-brand underline hover:text-brand-dark"
              >
                プライバシーポリシー
              </Link>
              に同意する
            </label>
          </div>
        )}
        <div className="flex items-start gap-2">
          <input
            id="producer-consent-agreedToProducerTerms"
            name="agreedToProducerTerms"
            type="checkbox"
            required
            checked={agreedToProducerTerms}
            onChange={(event) => setAgreedToProducerTerms(event.target.checked)}
            aria-invalid={termsError && !agreedToProducerTerms}
            aria-describedby={
              termsError ? "producer-consent-terms-error" : undefined
            }
            className="mt-1 size-5 shrink-0 accent-brand"
          />
          <label htmlFor="producer-consent-agreedToProducerTerms">
            <Link
              href="/producer-terms"
              target="_blank"
              className="text-brand underline hover:text-brand-dark"
            >
              利用規約(森びと向け)
            </Link>
            に同意する
          </label>
        </div>
        {termsError && (
          <p
            id="producer-consent-terms-error"
            className="text-note font-bold text-error"
          >
            {errorMessage("terms_not_agreed")}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={pending}
        className={buttonClass({ fullWidth: true })}
      >
        {pending ? "送信しています" : "同意して、森びととして登録する"}
      </button>
    </form>
  );
}

function errorMessage(error: ConsentFormError): string {
  switch (error) {
    case "password_too_short":
      return "パスワードが短すぎます。";
    case "password_too_long":
      return "パスワードが長すぎます。短くしてください。";
    case "terms_not_agreed":
      return "利用規約に同意してください。";
  }
}
