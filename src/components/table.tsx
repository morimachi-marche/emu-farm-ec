import type { ReactNode } from "react";

// 表の部品(globals.css の「部品の決まり」。議事録_2026_1219)。
// - 番号、金額、日付は改行させない。金額は右にそろえる(NUMBER_CELL_CLASS)。
// - 列が画面に入りきらないときは、ページの外にはみ出させず、表の枠の中だけを横にスクロールさせる。
//   いちばん左の列(行の見出し)は、横にスクロールしても動かさない(ROW_HEADER_CLASS)。
// - 見出しの行は太字にし、行と行の間は線で区切る。状態は StatusBadge を使う。
export function TableScroll({
  label,
  caption,
  children,
  className,
}: {
  // 横にスクロールできる枠の名前。枠にキーボードで移れるようにし、読み上げで何の表かを伝える
  label: string;
  // 表の題名。表の上に出し、表の名前にもなる
  caption?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        className="overflow-x-auto rounded-input border border-border"
      >
        <table className="w-full border-collapse text-card">
          {caption ? (
            <caption className="px-3 pt-2 text-left font-bold">
              {caption}
            </caption>
          ) : null}
          {children}
        </table>
      </div>
    </div>
  );
}

export const COLUMN_HEADER_CLASS =
  "border-b-2 border-border bg-surface-muted px-3 py-2 text-left font-bold whitespace-nowrap";

export const NUMBER_COLUMN_HEADER_CLASS = `${COLUMN_HEADER_CLASS.replace("text-left", "text-right")}`;

// 行の見出しの列の、いちばん上の見出し。横にスクロールしても動かさない
export const CORNER_HEADER_CLASS = `${COLUMN_HEADER_CLASS} sticky left-0`;

export const ROW_HEADER_CLASS =
  "sticky left-0 border-t border-border bg-white px-3 py-2 text-left font-bold whitespace-nowrap";

export const CELL_CLASS = "border-t border-border px-3 py-2";

export const NUMBER_CELL_CLASS = `${CELL_CLASS} text-right whitespace-nowrap tabular-nums`;
