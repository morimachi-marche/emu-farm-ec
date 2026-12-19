import { describe, expect, it } from "vitest";
import { fieldDescribedBy, formatCharacterCount } from "./field";

describe("fieldDescribedBy", () => {
  it("補足と誤りがないときは、付けない", () => {
    expect(fieldDescribedBy("name", {})).toBeUndefined();
  });

  it("補足だけのときは、補足の id を返す", () => {
    expect(fieldDescribedBy("name", { hint: "説明" })).toBe("name-hint");
  });

  it("誤りだけのときは、誤りの id を返す", () => {
    expect(fieldDescribedBy("name", { error: "入れてください" })).toBe(
      "name-error",
    );
  });

  it("両方あるときは、補足、誤りの順で返す", () => {
    expect(fieldDescribedBy("name", { hint: "説明", error: "誤り" })).toBe(
      "name-hint name-error",
    );
  });
});

describe("fieldDescribedBy の文字数", () => {
  it("文字数があるときは、補足、文字数、誤りの順で返す", () => {
    expect(
      fieldDescribedBy("intro", {
        hint: "説明",
        count: { length: 1, max: 10 },
        error: "誤り",
      }),
    ).toBe("intro-hint intro-count intro-error");
  });
});

describe("formatCharacterCount", () => {
  it("上限までは、今の数と上限を示す", () => {
    expect(formatCharacterCount({ length: 14, max: 2000 })).toBe(
      "14 / 2000文字",
    );
    expect(formatCharacterCount({ length: 2000, max: 2000 })).toBe(
      "2000 / 2000文字",
    );
  });

  it("上限を超えたときは、何文字多いかも示す", () => {
    expect(formatCharacterCount({ length: 2003, max: 2000 })).toBe(
      "2003 / 2000文字(3文字多い)",
    );
  });
});
