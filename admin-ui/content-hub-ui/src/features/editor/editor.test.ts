import { Schema } from "@tiptap/pm/model";
import { describe, expect, it } from "vitest";
import { findRanges } from "./search";

const schema = new Schema({
  nodes: {
    doc: { content: "paragraph+" },
    paragraph: { content: "inline*" },
    text: { group: "inline" },
    image: { group: "inline", inline: true },
  },
});
const paragraph = (...content: (string | null)[]) =>
  schema.node(
    "paragraph",
    null,
    content.map((part) =>
      part === null ? schema.node("image") : schema.text(part),
    ),
  );

describe("tìm trong bài", () => {
  it("trả đúng vị trí, kể cả sau ảnh", () => {
    const doc = schema.node("doc", null, [
      paragraph("React và react"),
      paragraph("a", null, "React"),
    ]);
    const ranges = findRanges(doc, "react");
    expect(ranges).toHaveLength(3);
    for (const { from, to } of ranges)
      expect(doc.textBetween(from, to).toLowerCase()).toBe("react");
  });

  it("không nối chữ giữa hai đoạn, không tìm chuỗi rỗng", () => {
    const doc = schema.node("doc", null, [paragraph("ab"), paragraph("cd")]);
    expect(findRanges(doc, "bc")).toEqual([]);
    expect(findRanges(doc, "")).toEqual([]);
  });
});
