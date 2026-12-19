import Link from "next/link";
import type { ComponentProps } from "react";

// 本文のリンク(globals.css の「部品の決まり」)。濃い緑の下線付きの文字にする。
// 文の中に置くときは TextLink、「〜に戻る」のように1行で置くときは BackLink を使う。
export const TEXT_LINK_CLASS =
  "text-brand underline hover:text-brand-dark active:text-brand-dark";

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props} className={`${TEXT_LINK_CLASS} ${className ?? ""}`} />
  );
}

// 「〜に戻る」のリンク。左向きの矢印を付け、押す場所の高さを 44px 以上にする。
export function BackLink({
  className,
  children,
  ...props
}: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className={`inline-flex min-h-11 items-center gap-1 ${TEXT_LINK_CLASS} ${className ?? ""}`}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M15 6l-6 6 6 6" />
      </svg>
      {children}
    </Link>
  );
}
