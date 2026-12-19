import type { ReactNode } from "react";

// フォームのまとまり(商品の登録の「1 写真」「2 商品のこと」など)。見出し、その下の説明の文、欄の順に並べ、
// まとまりの間は線で区切る(最初のまとまりの上には線を引かない)。
// 番号は、入れる順が決まっている長いフォームだけに付ける。
// 見出しの段は、画面の題名(h1)の下なら h2 にする。ページの中にさらに大きいまとまりがあるときは h3 を渡す。
export function FormSection({
  id,
  number,
  title,
  description,
  headingLevel = 2,
  children,
}: {
  id: string;
  number?: number;
  title: ReactNode;
  description?: ReactNode;
  headingLevel?: 2 | 3;
  children: ReactNode;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="flex flex-col gap-5 border-t border-border pt-8 first:border-t-0 first:pt-0"
    >
      <div className="flex flex-col gap-1.5">
        <Heading
          id={`${id}-heading`}
          className="flex items-center gap-3 font-heading text-heading"
        >
          {number !== undefined ? (
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-card font-bold text-white">
              {number}
            </span>
          ) : null}
          <span>{title}</span>
        </Heading>
        {description ? (
          <p className="text-card text-text-muted">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}
