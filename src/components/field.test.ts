import { describe, expect, it } from "vitest";
import { fieldDescribedBy } from "./field";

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
