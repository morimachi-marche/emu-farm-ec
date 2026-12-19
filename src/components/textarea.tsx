"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type TextareaHTMLAttributes,
} from "react";

import { INPUT_CLASS } from "./field";

// 長い文の入力欄(紹介文、商品の説明など)。入れた文の量に合わせて高くなり、欄の中にスクロールを作らない
// (欄の中にもう1つのスクロールがあると、スマートフォンで読みにくいため。議事録_2026_1219)。
// 高さは rows の行数より低くならない。文字数の表示は、Field の count で出す。
export function Textarea({
  className,
  rows = 5,
  onInput,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const fitHeight = useCallback(() => {
    const element = ref.current;
    if (!element) return;
    element.style.height = "auto";
    // scrollHeight は枠を含まないため、枠の太さを足す(box-sizing: border-box)。
    const border = element.offsetHeight - element.clientHeight;
    element.style.height = `${element.scrollHeight + border}px`;
  }, []);

  // 値が外から変わったとき(最初の表示、保存の誤りで値を戻したとき)にも合わせる。
  useLayoutEffect(fitHeight, [fitHeight, props.value, props.defaultValue]);

  // 画面の幅が変わると、折り返しが変わり、要る高さも変わる。
  useEffect(() => {
    window.addEventListener("resize", fitHeight);
    return () => window.removeEventListener("resize", fitHeight);
  }, [fitHeight]);

  return (
    <textarea
      {...props}
      ref={ref}
      rows={rows}
      onInput={(event) => {
        fitHeight();
        onInput?.(event);
      }}
      className={`${INPUT_CLASS} resize-none overflow-hidden py-3 ${className ?? ""}`}
    />
  );
}
