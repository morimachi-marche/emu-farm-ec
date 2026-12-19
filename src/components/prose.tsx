import type { ReactNode } from "react";

// 長い文の部品。見た目は globals.css の .prose-ja で決める(要素ごとに決めるため、クラスでなく CSS に書く)。利用規約、プライバシーポリシーなどに使う。
// - 幅は1行40文字ほどに抑える。
// - 条の見出し(h2)は太字の 17px にし、前に 32px の余白を置く。段落と項の間は 16px。
// - 項(ol > li)は「1.」の番号付き。号(ol ol > li)は「(1)」の番号を自動で付け、一段下げる(本文には番号を書かない)。
//   どちらも、2行目以降の文の頭を、番号の後ろにそろえる。
// - 定義などの箇条書き(ul)は点を付ける。
// - 本文のリンクは、濃い緑の下線付きの文字にする。
export function Prose({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`prose-ja ${className ?? ""}`}>{children}</div>;
}
