import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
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

// 欄の名前、補足、誤りをまとめる。id は、欄と、補足・誤りの文を結ぶのに使う。
// 補足と誤りの id は、hintId と errorId で受け取り、欄の aria-describedby に渡す(fieldDescribedBy を使う)。
export function Field({
  id,
  label,
  required = false,
  hint,
  error,
  children,
}: {
  id: string;
  label: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="flex items-center gap-2 text-card font-bold"
      >
        {label}
        {required ? <RequiredBadge /> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="text-note text-text-muted">
          {hint}
        </p>
      ) : null}
      {children}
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

// Field の補足と誤りの文を、欄から読み上げられるように結ぶ。
export function fieldDescribedBy(
  id: string,
  { hint, error }: { hint?: unknown; error?: unknown },
): string | undefined {
  const ids = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(
    Boolean,
  );
  return ids.length > 0 ? ids.join(" ") : undefined;
}

export function TextInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${INPUT_CLASS} ${className ?? ""}`} />;
}

export function Select({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${INPUT_CLASS} ${className ?? ""}`} />;
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`${INPUT_CLASS} py-3 leading-[1.8] ${className ?? ""}`}
    />
  );
}
