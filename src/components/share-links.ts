// 「シェアする」で、ブラウザーの共有の機能(Web Share API)が使えないときに出すリンク。
// どれも各サービスの公開の共有の URL で、外部のスクリプトは読み込まない(CSP を広げない)。
// Instagram には、ウェブのページから共有する URL がない。スマートフォンでは、共有の機能の一覧に Instagram が出る。
export type ShareLink = {
  service: "x" | "facebook" | "line";
  label: string;
  href: string;
};

export function shareLinks(url: string, text: string): ShareLink[] {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);
  return [
    {
      service: "x",
      label: "X でポスト",
      href: `https://x.com/intent/post?url=${u}&text=${t}`,
    },
    {
      service: "facebook",
      label: "Facebook でシェア",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    },
    {
      service: "line",
      label: "LINE で送る",
      href: `https://social-plugins.line.me/lineit/share?url=${u}`,
    },
  ];
}
