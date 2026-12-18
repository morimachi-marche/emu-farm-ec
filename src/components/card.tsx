import type { ReactNode } from "react";

// カードの決まり: 角 12px、線で区切り、影は付けない(影は、浮いているものだけ)。
export function Card({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`overflow-hidden rounded-card border border-border bg-white ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
