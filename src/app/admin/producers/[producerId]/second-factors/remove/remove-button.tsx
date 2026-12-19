"use client";

import { useFormStatus } from "react-dom";

import { buttonClass } from "@/components/button";

// 手段の登録をすべて消すボタン(FR-234)。送信の間は押せなくし、続けて2回送られないようにする。
// 2回送られても、2回目は消す手段がなく、記録と知らせは増えない(データベースの関数 account_admin_remove_second_factors)。
export function RemoveButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={buttonClass({ variant: "danger", fullWidth: true })}
    >
      手段の登録をすべて消す
    </button>
  );
}
