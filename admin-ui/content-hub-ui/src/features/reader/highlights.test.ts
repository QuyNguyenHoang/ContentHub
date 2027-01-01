import { describe, expect, it } from "vitest";
import { addHighlight, findNearest, quoteLink } from "./highlights";

const item = (id: string, start: number, text: string) => ({ id, start, text });

describe("tô sáng", () => {
  it("tìm đúng chỗ khi đoạn lặp lại hoặc bài đã sửa", () => {
    const content = "abc xyz abc xyz abc";
    expect(findNearest(content, "abc", 9)).toBe(8);
    expect(findNearest(content, "abc", 100)).toBe(16);
    expect(findNearest(content, "không", 0)).toBe(-1);
  });

  it("đoạn mới nuốt đoạn nằm bên trong, xếp theo thứ tự", () => {
    const list = [item("a", 10, "12345"), item("b", 40, "xyz")];
    expect(
      addHighlight(list, item("c", 5, "x".repeat(20))).map(({ id }) => id),
    ).toEqual(["c", "b"]);
    expect(addHighlight(list, item("d", 20, "q")).map(({ id }) => id)).toEqual([
      "a",
      "d",
      "b",
    ]);
  });

  it("liên kết tới đoạn trích", () => {
    expect(quoteLink("https://a.vn/b#c", "chữ - nghĩa")).toBe(
      `https://a.vn/b#:~:text=${encodeURIComponent("chữ").replaceAll("-", "%2D")}%20%2D%20${encodeURIComponent("nghĩa")}`,
    );
    expect(quoteLink("https://a.vn", "a b c d e f g h i k l m n")).toBe(
      "https://a.vn#:~:text=a%20b%20c%20d%20e,i%20k%20l%20m%20n",
    );
  });
});
