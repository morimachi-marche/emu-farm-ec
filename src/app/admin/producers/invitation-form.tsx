"use client";

import { useActionState } from "react";

import { buttonClass } from "@/components/button";
import { Field, fieldDescribedBy, INPUT_CLASS } from "@/components/field";

import { submitInvitation } from "./actions";
import { initialInvitationFormState, type InvitationFormState } from "./state";

// 生産者の招待のフォーム(SCR-047。FR-001)。誤りを返したときは、入れたメールアドレスを入力欄に戻す。
export function InvitationForm() {
  const [state, formAction, pending] = useActionState(
    submitInvitation,
    initialInvitationFormState,
  );
  const email = state.status === "idle" ? "" : state.email;

  const error = ERRORS[state.status];
  const id = "producer-invitation-email";

  return (
    <form action={formAction} className="mt-4 space-y-6" noValidate>
      <Field
        id={id}
        label="招待するメールアドレス"
        required
        hint="まだ受けられていない招待があるメールアドレスに送ると、前のメールのリンクは使えなくなり、新しいリンクのメールが届きます。"
        // 送ったあとの誤りは、読み上げで知らせる
        error={error ? <span role="alert">{error}</span> : undefined}
      >
        <input
          // 誤りを返したときに、入れた値で作り直す。
          key={email}
          id={id}
          name="email"
          type="email"
          autoComplete="off"
          required
          defaultValue={email}
          aria-invalid={error !== undefined || undefined}
          aria-describedby={fieldDescribedBy(id, { hint: true, error })}
          className={INPUT_CLASS}
        />
      </Field>
      <button
        type="submit"
        disabled={pending}
        className={buttonClass({ fullWidth: true })}
      >
        招待を送る
      </button>
    </form>
  );
}

// 断ったときの、欄の下の文。
const ERRORS: Partial<Record<InvitationFormState["status"], string>> = {
  invalid: "メールアドレスの形が正しくありません。",
  admin_email:
    "このメールアドレスは、管理者のアカウントに使われているため、招待を送れません。",
  already_producer: "このメールアドレスの会員は、すでに生産者です。",
};
