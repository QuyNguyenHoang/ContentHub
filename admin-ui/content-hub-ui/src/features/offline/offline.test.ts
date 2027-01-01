import { describe, expect, it } from "vitest";
import { keepPost, type OfflinePost } from "./offlineStore";

const post = (id: string, size = 1): OfflinePost => ({
  id,
  name: id,
  author: "",
  content: "x".repeat(size),
  savedAt: "",
});

describe("bài đọc offline", () => {
  it("bài vừa mở lên đầu, không trùng", () =>
    expect(
      keepPost([post("a"), post("b")], post("b")).map(({ id }) => id),
    ).toEqual(["b", "a"]));

  it("giữ tối đa 20 bài", () => {
    const list = Array.from({ length: 30 }, (_, index) => post(String(index)));
    expect(keepPost(list, post("new"))).toHaveLength(20);
  });

  it("bỏ bài quá dung lượng", () =>
    expect(
      keepPost([post("a", 600_000), post("b", 10)], post("c", 500_000)).map(
        ({ id }) => id,
      ),
    ).toEqual(["c"]));
});
