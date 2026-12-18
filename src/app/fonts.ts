import { Noto_Sans_JP, Zen_Maru_Gothic } from "next/font/google";

// サイトの書体。ビルドのときに Google Fonts から取り込み、サイトから配る(利用者のブラウザーは Google に接続しない)。
// 日本語の文字は、Google が文字の範囲ごとに分けたファイルで配り、ブラウザーは使う文字のファイルだけを読む。
// 日本語の範囲には先読みの対象がないため、preload は false にする。
export const notoSansJp = Noto_Sans_JP({
  weight: ["400", "700"],
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--font-noto-sans-jp",
});

export const zenMaruGothic = Zen_Maru_Gothic({
  weight: "700",
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--font-zen-maru-gothic",
});
