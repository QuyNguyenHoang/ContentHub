import { Schema } from "@tiptap/pm/model";
import { EditorState, TextSelection } from "@tiptap/pm/state";
import { describe, expect, it } from "vitest";
import { moveBlock } from "./moveBlock";

const schema = new Schema({
  nodes: {
    doc: { content: "paragraph+" },
    paragraph: { content: "text*" },
    text: {},
  },
});
const doc = schema.node(
  "doc",
  null,
  ["một", "hai", "ba"].map((text) =>
    schema.node("paragraph", null, [schema.text(text)]),
  ),
);
const at = (pos: number) =>
  EditorState.create({ doc, selection: TextSelection.create(doc, pos) });
const read = (tr: ReturnType<typeof moveBlock>) =>
  tr?.doc.children.map((node) => node.textContent);

describe("đổi chỗ khối", () => {
  it("lên và xuống, con trỏ đi theo", () => {
    // Con trỏ ở giữa chữ "hai"
    expect(read(moveBlock(at(7), -1))).toEqual(["hai", "một", "ba"]);
    const down = moveBlock(at(7), 1);
    expect(read(down)).toEqual(["một", "ba", "hai"]);
    expect(down?.selection.$from.parent.textContent).toBe("hai");
  });

  it("đứng yên ở hai đầu", () => {
    expect(moveBlock(at(1), -1)).toBeNull();
    expect(moveBlock(at(12), 1)).toBeNull();
  });
});
