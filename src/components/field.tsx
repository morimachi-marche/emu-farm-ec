import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";

// 入力欄の決まり(globals.css の「部品の決まり」)。高さ 48px、角 8px、枠は --color-border-strong。
// 欄の名前は欄の上に書き、うすい文字(例)を名前の代わりにしない。必ず入れる欄に「必須」を付ける。
// 誤りは、欄のすぐ下に、赤い文字とアイコンで、直し方を書く。
export const INPUT_CLASS =
  "w-full min-h-12 rounded-input border border-border-strong bg-white px-3 text-body text-text " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-info " +
  "aria-invalid:border-2 aria-invalid:border-error disabled:bg-surface-muted disabled:text-text-muted";

// 「必須」の札は、見た目だけに出す。読み上げでは、欄の required が「必須」を伝えるため、札は読ませない
// (欄の名前に「必須」が混ざらないようにするためでもある)。
export function RequiredBadge() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center rounded-full bg-error px-2 text-note leading-normal font-bold text-white"
    >
      必須
    </span>
  );
}

// 文字数の表示に渡す値。length は今の文字の数(characterLength で数える)、max は上限。
export type CharacterCount = { length: number; max: number };

// 欄の名前、補足、文字数、誤りをまとめる。id は、欄と、補足・文字数・誤りの文を結ぶのに使う。
// 欄の aria-describedby には、fieldDescribedBy で作った値を渡す。
export function Field({
  id,
  label,
  required = false,
  hint,
  count,
  error,
  children,
}: {
  id: string;
  label: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  count?: CharacterCount;
  error?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {/* 「必須」の札は label の外に置く。label の文字が欄の名前そのものになるようにするため
          (label の中に置くと、aria-hidden でも label の文字に「必須」が混ざり、欄を名前で探せなくなる)。 */}
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="text-card font-bold">
          {label}
        </label>
        {required ? <RequiredBadge /> : null}
      </div>
      {hint ? (
        <p id={`${id}-hint`} className="text-note text-text-muted">
          {hint}
        </p>
      ) : null}
      {children}
      {count ? <CharacterCountText id={`${id}-count`} count={count} /> : null}
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </div>
  );
}

// 欄の下の誤りの文。赤い文字とアイコンで、直し方を書く。Field、RadioGroup、同意のチェックボックスで使う。
export function FieldError({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <p
      id={id}
      className="flex items-start gap-1.5 text-note font-bold text-error"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="mt-0.5 shrink-0"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v6M12 16.5v.5" />
      </svg>
      {children}
    </p>
  );
}

// 欄の下の文字数の表示(例: 「14 / 2000文字」)。上限を超えたときは、赤い文字にする。
// 打つたびに読み上げると邪魔になるため、知らせ(aria-live)にはせず、欄の説明として結ぶ。
function CharacterCountText({
  id,
  count,
}: {
  id: string;
  count: CharacterCount;
}) {
  const over = count.length > count.max;
  return (
    <p
      id={id}
      className={`self-end text-note tabular-nums ${over ? "font-bold text-error" : "text-text-muted"}`}
    >
      {formatCharacterCount(count)}
    </p>
  );
}

export function formatCharacterCount({ length, max }: CharacterCount): string {
  const text = `${length} / ${max}文字`;
  return length > max ? `${text}(${length - max}文字多い)` : text;
}

// Field の補足、文字数、誤りの文を、欄から読み上げられるように結ぶ。
export function fieldDescribedBy(
  id: string,
  { hint, count, error }: { hint?: unknown; count?: unknown; error?: unknown },
): string | undefined {
  const ids = [
    hint ? `${id}-hint` : "",
    count ? `${id}-count` : "",
    error ? `${id}-error` : "",
  ].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

export function TextInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${INPUT_CLASS} ${className ?? ""}`} />;
}

// 日付の欄。年、月、日を別の欄に分けず、ブラウザの日付の欄(type="date")を使う
// (分けると、狭い幅で年が切れて読めなくなるため。議事録_2026_1219)。値は YYYY-MM-DD で送られる。
export function DateInput({
  className,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <TextInput
      {...props}
      type="date"
      className={`tablet:max-w-field-date ${className ?? ""}`}
    />
  );
}

export function Select({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${INPUT_CLASS} ${className ?? ""}`} />;
}
