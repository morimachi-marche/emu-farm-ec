import Link from "next/link";

// サイトの名前とロゴ。ふりがなは付けない(Issue #371)。
export function SiteLogo() {
  return (
    <Link
      href="/"
      className="flex min-h-11 items-center gap-2 text-text no-underline"
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0 text-brand-light"
      >
        <path d="M12 22V11" />
        <path d="M12 14c-5 0-8-3.5-8-9 5 0 8 3.5 8 9z" />
        <path d="M12 11c0-4.5 2.7-7 8-7 0 4.5-2.7 7-8 7z" />
      </svg>
      <span className="font-heading text-heading">森町マルシェ</span>
    </Link>
  );
}
