import { describe, expect, it } from "vitest";
import { buttonClass } from "./button";

describe("buttonClass", () => {
  it("指定しないときは、主なボタンの大きさ md にする", () => {
    const value = buttonClass();
    expect(value).toContain("bg-brand ");
    expect(value).toContain("min-h-12");
  });

  it("購入のボタンは柿色にする", () => {
    expect(buttonClass({ variant: "buy" })).toContain("bg-buy ");
  });

  it("小さいボタンは高さ 40px にする", () => {
    expect(buttonClass({ size: "sm" })).toContain("min-h-10");
  });

  it("文字だけのボタンは、大きさの指定を使わず、押す場所を 44px にする", () => {
    const value = buttonClass({ variant: "text", size: "md" });
    expect(value).not.toContain("min-h-12");
    expect(value).toContain("min-h-11");
  });

  it("fullWidth で横いっぱいにする", () => {
    expect(buttonClass({ fullWidth: true })).toContain("w-full");
    expect(buttonClass()).not.toContain("w-full");
  });
});
