import Link from "next/link";
import { SiteLogo } from "./site-logo";

// ページの上の枠。左にロゴ、右にアカウントの入口を置く。
// 案の検索の欄とメニューは、それぞれのページ(商品と森びとの検索、森町マルシェについて)を作る作業で、ここに足す。
// アカウントの入口の先は注文の履歴で、ログインしていない人はそこからログインのページへ移る。
// ここではログインしているかを確かめない(すべてのページが求めのたびに作り直され、表示が遅くなるため。NFR-017)。
export function SiteHeader() {
  return (
    <header className="border-b border-border bg-white">
      <div className="mx-auto flex w-full max-w-content items-center justify-between px-4 py-2 tablet:px-6 pc:px-8">
        <SiteLogo />
        <Link
          href="/account/orders"
          className="flex min-h-11 min-w-11 items-center justify-center gap-1 text-text no-underline"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
          </svg>
          <span className="text-note">アカウント</span>
        </Link>
      </div>
    </header>
  );
}
