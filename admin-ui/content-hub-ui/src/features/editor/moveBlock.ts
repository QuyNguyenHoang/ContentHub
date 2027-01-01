import { Extension } from "@tiptap/core";
import { NodeSelection, Selection, TextSelection } from "@tiptap/pm/state";
import type { EditorState, Transaction } from "@tiptap/pm/state";

/** Đổi chỗ khối đang đứng với khối liền trên (-1) hoặc liền dưới (1), con trỏ đi theo. */
export const moveBlock = (
  state: EditorState,
  step: -1 | 1,
): Transaction | null => {
  const { doc, selection, tr } = state;
  const { $from } = selection;
  const index = $from.index(0);
  const other = doc.maybeChild(index + step);
  const node = doc.maybeChild(index);
  if (!node || !other) return null;
  const start = $from.posAtIndex(index, 0);
  const target = step < 0 ? start - other.nodeSize : start + other.nodeSize;
  tr.delete(start, start + node.nodeSize).insert(target, node);
  const from = target + selection.from - start;
  tr.setSelection(
    selection instanceof NodeSelection
      ? NodeSelection.create(tr.doc, from)
      : selection instanceof TextSelection &&
          selection.to <= start + node.nodeSize
        ? TextSelection.create(tr.doc, from, target + selection.to - start)
        : Selection.near(tr.doc.resolve(target + 1)),
  );
  return tr.scrollIntoView();
};

export const MoveBlock = Extension.create({
  name: "moveBlock",
  addKeyboardShortcuts() {
    const run = (step: -1 | 1) => () => {
      const tr = moveBlock(this.editor.state, step);
      if (tr) this.editor.view.dispatch(tr);
      return true;
    };
    return { "Alt-ArrowUp": run(-1), "Alt-ArrowDown": run(1) };
  },
});
