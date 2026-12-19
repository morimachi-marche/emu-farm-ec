"use client";

import { useActionState } from "react";

import { FEE_RATE_MESSAGES, initialFeeRateFormState } from "../state";
import { submitFeeRate } from "./actions";
import { buttonClass } from "@/components/button";
import { Field, fieldDescribedBy, INPUT_CLASS } from "@/components/field";

// アプリケーション手数料の率のフォーム(SCR-048。FR-015)。オーナーにだけ示す。
// 誤りを返したときは、入れた率を入力欄に戻す。
export function FeeRateForm({
  producerId,
  currentPercent,
}: {
  producerId: string;
  currentPercent: string;
}) {
  const [state, formAction, pending] = useActionState(
    submitFeeRate,
    initialFeeRateFormState,
  );
  const percent = state.status === "idle" ? currentPercent : state.percent;

  return (
    <form action={formAction} className="mt-4 space-y-4" noValidate>
      <input type="hidden" name="producerId" value={producerId} />
      <Field
        id="producer-fee-percent"
        label="新しい率(%)"
        required
        hint="0以上100未満の数で、小数2桁まで入れられます。すでにある注文の手数料は、注文の時点の率のまま変わりません。"
        // 送ったあとの結果は、読み上げで知らせる
        error={
          state.status !== "idle" ? (
            <span role="alert">{FEE_RATE_MESSAGES[state.status]}</span>
          ) : undefined
        }
      >
        <input
          // 誤りを返したときに、入れた値で作り直す。
          key={percent}
          id="producer-fee-percent"
          name="percent"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          required
          defaultValue={percent}
          aria-invalid={state.status === "invalid_percent" || undefined}
          aria-describedby={fieldDescribedBy("producer-fee-percent", {
            hint: true,
            error: state.status !== "idle",
          })}
          className={`${INPUT_CLASS} tablet:max-w-field-postal`}
        />
      </Field>
      <button
        type="submit"
        disabled={pending}
        className={buttonClass({ fullWidth: true })}
      >
        率を変える
      </button>
    </form>
  );
}
