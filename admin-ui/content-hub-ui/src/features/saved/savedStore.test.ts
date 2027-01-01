import { expect, it } from "vitest";
import { readLink, removeFolder, toggleSaved, type Saved } from "./savedStore";

const empty: Saved = { items: [], folders: ["Học"] };
const post = { id: "1", kind: "post" as const, title: "A", url: "/posts/a-1" };

it("lưu rồi bỏ lưu", () => {
  const once = toggleSaved(empty, post);
  expect(once.items).toHaveLength(1);
  expect(toggleSaved(once, post).items).toHaveLength(0);
});

it("xóa bộ sưu tập vẫn giữ các mục", () => {
  const saved = toggleSaved(empty, post);
  saved.items[0].folder = "Học";
  expect(removeFolder(saved, "Học")).toMatchObject({
    folders: [],
    items: [{ id: "1", folder: "" }],
  });
});

it("chỉ nhận liên kết web an toàn", () => {
  expect(readLink("example.com/a")).toBe("https://example.com/a");
  expect(readLink("http://example.com")).toBe("http://example.com/");
  expect(readLink("javascript:alert(1)")).toBeNull();
  expect(readLink("data:text/html,x")).toBeNull();
  expect(readLink("không phải link")).toBeNull();
});
