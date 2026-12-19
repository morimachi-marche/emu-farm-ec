import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "退会しました",
};

// 退会の完了(SCR-031)。退会のあとは、ログインの状態がないため、ログインが要らないページにし、決まった文だけを示す。
export default function WithdrawDonePage() {
  return (
    <main className="mx-auto w-full max-w-form flex-1 px-4 py-8">
      <h1 className="font-heading text-title">退会しました</h1>
      <p className="mt-6">
        ご利用ありがとうございました。進んでいる注文は、注文の確認のメールにあるリンクから、注文の画面を開けます。
      </p>
      <p className="mt-6 text-center">
        <Link href="/" className="text-brand underline hover:text-brand-dark">
          トップページへ
        </Link>
      </p>
    </main>
  );
}
