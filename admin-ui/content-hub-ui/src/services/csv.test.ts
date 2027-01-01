import { describe, expect, it } from "vitest";
import { toCsv } from "./csv";

describe("xuất CSV", () => {
  it("bọc dấu phẩy, nháy và xuống dòng", () =>
    expect(toCsv([["a,b", 'nói "chào"', "x\ny", 3, null]])).toBe(
      '\ufeff"a,b","nói ""chào""","x\ny",3,\r\n',
    ));

  it("không để ô chạy như công thức", () =>
    expect(toCsv([["=1+1", "@sum", "-2", -2]])).toBe(
      "\ufeff'=1+1,'@sum,'-2,-2\r\n",
    ));
});
