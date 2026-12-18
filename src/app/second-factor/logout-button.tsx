import { submitPendingLogout } from "./actions";
import { buttonClass } from "@/components/button";

// ログインの途中の人のログアウトのボタン。2段階認証の確認(SCR-025)と、手段の画面(SCR-028)に置く。
export function PendingLogoutButton() {
  return (
    <form action={submitPendingLogout} className="mt-10">
      <button
        type="submit"
        className={buttonClass({ variant: "outline", fullWidth: true })}
      >
        ログアウトする
      </button>
    </form>
  );
}
