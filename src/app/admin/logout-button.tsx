import { buttonClass } from "@/components/button";

import { submitAdminLogout } from "./actions";

// 管理者のログアウトのボタン。管理者の画面に置く。ログインの途中の人のログアウトは、src/app/second-factor/logout-button.tsx である。
export function AdminLogoutButton() {
  return (
    <form action={submitAdminLogout} className="mt-10">
      <button
        type="submit"
        className={buttonClass({ variant: "outline", fullWidth: true })}
      >
        ログアウトする
      </button>
    </form>
  );
}
