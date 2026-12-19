"use client";

import { buttonClass } from "@/components/button";

// 新しいパスワードを決める(SCR-027)で、結果を受け取れなかったときの表示(Next.js の公式ページ「error.js」)。
// 通信が切れたときと、サーバーの処理が失敗したときに出る。再設定できたかどうかは、分からない。
// リンクを使ったあとに、パスワードを変える処理か、ログインの状態を終わらせる処理が失敗したときも、ここに出る。
// そのときは、もう一度申し込む。
export default function NewPasswordError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-form flex-1 px-4 py-8">
      <h1 className="font-heading text-title">新しいパスワードを決める</h1>
      <p role="alert" className="mt-6">
        再設定できたかを確かめられませんでした。新しいパスワードでログインできないときは、もう一度、再設定を申し込んでください。
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className={`mt-6 ${buttonClass({ fullWidth: true })}`}
      >
        もう一度試す
      </button>
    </main>
  );
}
