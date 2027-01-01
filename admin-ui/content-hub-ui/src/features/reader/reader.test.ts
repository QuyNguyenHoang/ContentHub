import { expect, it } from "vitest";
import type {
  PostDetailResponse,
  PostResponse,
} from "../../api/content/post.api";
import { rememberPlace, splitSpeech } from "./readerStore";
import { rankRelated } from "./related";

it("chỉ nhớ chỗ đang đọc dở", () => {
  expect(rememberPlace({}, "a", 0.5)).toEqual({ a: 0.5 });
  expect(rememberPlace({ a: 0.5 }, "a", 0.99)).toEqual({});
  expect(rememberPlace({ a: 0.5 }, "a", 0)).toEqual({});
});

it("chia câu cho giọng đọc và không mất chữ", () => {
  const text = `Câu một. Câu hai? ${"từ ".repeat(200).trim()}`;
  const parts = splitSpeech(text, 100);
  expect(parts.slice(0, 2)).toEqual(["Câu một.", "Câu hai?"]);
  expect(parts.every((part) => part.length <= 100)).toBe(true);
  expect(parts.join(" ")).toBe(text);
});

it("xếp bài liên quan theo thẻ rồi danh mục, bỏ chính nó", () => {
  const post = (id: string, tags: string[], categoryName = "No Category") =>
    ({
      id,
      categoryName,
      viewCount: 0,
      listTag: tags.map((name) => ({ id: name, name, slug: name })),
    }) as PostResponse & Pick<PostDetailResponse, "listTag">;
  const current = post("me", ["a", "b"], "Web");
  const pool = [current, post("x", []), post("c", [], "Web"), post("t", ["a"])];
  expect(rankRelated(current, pool).map(({ id }) => id)).toEqual(["t", "c"]);
});
