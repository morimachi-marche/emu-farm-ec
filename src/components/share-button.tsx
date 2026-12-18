"use client";

import { useState } from "react";
import { buttonClass, type ButtonVariant } from "./button";
import { shareLinks } from "./share-links";

// 「シェアする」のボタン。森びとと買う人が、ページを Instagram、LINE などで知らせるためのもの。
// スマートフォンでは、ブラウザーの共有の機能(Web Share API)で、端末の共有の一覧(Instagram、LINE、X など)を開く。
// 共有の機能がないブラウザー(パソコンの一部)では、X、Facebook、LINE のリンクと「URL をコピー」を出す。
// 外部のスクリプトは読み込まない。url は、サイトの絶対 URL を渡す。
export function ShareButton({
  url,
  text,
  label = "シェアする",
  variant = "outline",
  fullWidth = false,
}: {
  url: string;
  text: string;
  label?: string;
  variant?: ButtonVariant;
  fullWidth?: boolean;
}) {
  const [open, setOpen] = useState(false);

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: text, text, url });
        return;
      } catch (error) {
        // 利用者が一覧を閉じたときは、何もしない
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }
    setOpen((current) => !current);
  }

  return (
    <div className={`flex flex-col gap-2 ${fullWidth ? "w-full" : ""}`}>
      <button
        type="button"
        onClick={share}
        aria-expanded={open}
        className={buttonClass({ variant, fullWidth })}
      >
        <ShareIcon />
        {label}
      </button>
      {open ? (
        <div className="flex flex-wrap gap-2">
          {shareLinks(url, text).map((link) => (
            <a
              key={link.service}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass({ variant: "subtle", size: "sm" })}
            >
              {link.label}
            </a>
          ))}
          <CopyUrlButton url={url} size="sm" variant="subtle" />
        </div>
      ) : null}
    </div>
  );
}

// 「URL をコピー」のボタン。森びとが、Instagram のストーリーズのリンクやプロフィールのリンクに貼るためのもの。
export function CopyUrlButton({
  url,
  variant = "outline",
  size = "md",
  fullWidth = false,
}: {
  url: string;
  variant?: ButtonVariant;
  size?: "md" | "sm";
  fullWidth?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // コピーできないブラウザーでは、URL を選べる形で示す
      window.prompt("この URL をコピーしてください", url);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={buttonClass({ variant, size, fullWidth })}
    >
      <CopyIcon />
      <span aria-live="polite">
        {copied ? "コピーしました" : "URL をコピー"}
      </span>
    </button>
  );
}

function ShareIcon() {
  return (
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
      <path d="M12 15V3" />
      <path d="M8 7l4-4 4 4" />
      <path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
    </svg>
  );
}

function CopyIcon() {
  return (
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
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 012-2h9" />
    </svg>
  );
}
