import { describe, expect, it } from "vitest";
import { shareLinks } from "./share-links";

describe("shareLinks", () => {
  const url = "https://morimachi-marche.com/producers/1?a=1&b=2";
  const text = "森町マルシェ & 森びと";

  it("X、Facebook、LINE の順で返す", () => {
    expect(shareLinks(url, text).map((link) => link.service)).toEqual([
      "x",
      "facebook",
      "line",
    ]);
  });

  it("URL と文を、そのまま埋め込まず、エンコードして渡す", () => {
    const [x, facebook, line] = shareLinks(url, text);
    const encodedUrl = encodeURIComponent(url);
    expect(x.href).toBe(
      `https://x.com/intent/post?url=${encodedUrl}&text=${encodeURIComponent(text)}`,
    );
    expect(facebook.href).toBe(
      `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    );
    expect(line.href).toBe(
      `https://social-plugins.line.me/lineit/share?url=${encodedUrl}`,
    );
  });

  it("リンクは、どれも https で、ほかの値を足せない形にする", () => {
    for (const link of shareLinks(url, text)) {
      expect(link.href.startsWith("https://")).toBe(true);
      expect(
        new URL(link.href).searchParams.get("url") ??
          new URL(link.href).searchParams.get("u"),
      ).toBe(url);
    }
  });
});
