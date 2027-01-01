import { describe, expect, it } from "vitest";
import type { CommentResponse } from "../../api/content/comment.api";
import {
  addComment,
  findPath,
  readAuthors,
  readMention,
  readParts,
  readReplyTarget,
  setContent,
} from "./commentTree";

const comment = (id: string, parentId = "", children: CommentResponse[] = []) =>
  ({
    id,
    parentId,
    children,
    author: `A${id}`,
    content: id,
  }) as CommentResponse;

const tree = [comment("1", "", [comment("2", "1", [comment("3", "2")])])];

describe("cây bình luận", () => {
  it("thêm đúng chỗ, không thêm trùng", () => {
    expect(addComment(tree, comment("4"))[0].id).toBe("4");
    expect(addComment(tree, comment("4"), "end")[1].id).toBe("4");
    const replied = addComment(tree, comment("5", "2"));
    expect(findPath(replied, "5").map(({ id }) => id)).toEqual(["1", "2", "5"]);
    expect(addComment(tree, comment("3", "2"))).toBe(tree);
  });

  it("đổi nội dung mà không sửa cây cũ", () => {
    const next = setContent(tree, "3", "mới");
    expect(findPath(next, "3").at(-1)?.content).toBe("mới");
    expect(findPath(tree, "3").at(-1)?.content).toBe("3");
  });

  it("trả lời cấp cuối thì gắn cùng cha", () => {
    expect(readReplyTarget(comment("1"), 0)).toEqual({
      parentId: "1",
      depth: 1,
    });
    expect(readReplyTarget(comment("3", "2"), 2)).toEqual({
      parentId: "2",
      depth: 2,
    });
  });

  it("gom tên không trùng", () =>
    expect(readAuthors(tree)).toEqual(["A1", "A2", "A3"]));
});

describe("chữ trong bình luận", () => {
  it("nhận ra @ đang gõ, bỏ qua email", () => {
    expect(readMention("chào @Ng", 8)).toEqual({ query: "Ng", from: 5 });
    expect(readMention("a@b", 3)).toBeNull();
    expect(readMention("@An nhé", 7)).toBeNull();
  });

  it("tách định dạng và giữ nguyên chữ còn lại", () => {
    expect(
      readParts("Xem **kỹ** `npm i` ở https://a.com/b?c=1. <b>x</b>"),
    ).toEqual([
      { kind: "text", text: "Xem " },
      { kind: "bold", text: "kỹ" },
      { kind: "text", text: " " },
      { kind: "code", text: "npm i" },
      { kind: "text", text: " ở " },
      { kind: "link", text: "https://a.com/b?c=1" },
      { kind: "text", text: ". <b>x</b>" },
    ]);
    expect(readParts("2 ** 3 ** 4")).toEqual([
      { kind: "text", text: "2 ** 3 ** 4" },
    ]);
    expect(readParts("javascript:alert(1)")[0].kind).toBe("text");
  });
});
