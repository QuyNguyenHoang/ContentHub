import { Extension } from "@tiptap/core";
import type { Node as ProseNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { Editor } from "@tiptap/react";

export interface Range {
  from: number;
  to: number;
}

interface SearchState {
  query: string;
  active: number;
  ranges: Range[];
}

const EMPTY: SearchState = { query: "", active: 0, ranges: [] };
const searchKey = new PluginKey<SearchState>("search");

/** Tìm trong từng đoạn, không phân biệt hoa thường nhưng có phân biệt dấu. */
export const findRanges = (doc: ProseNode, query: string): Range[] => {
  const target = query.toLowerCase();
  const ranges: Range[] = [];
  if (!target) return ranges;
  doc.descendants((node, position) => {
    if (!node.isTextblock) return;
    // Ảnh hay xuống dòng tính là một chữ, để vị trí trong chuỗi khớp vị trí trong bài
    const text = node
      .textBetween(0, node.content.size, "\n", "\ufffc")
      .toLowerCase();
    for (
      let at = text.indexOf(target);
      at !== -1;
      at = text.indexOf(target, at + target.length)
    )
      ranges.push({
        from: position + 1 + at,
        to: position + 1 + at + target.length,
      });
  });
  return ranges;
};

export const SearchExtension = Extension.create({
  name: "search",
  addProseMirrorPlugins: () => [
    new Plugin<SearchState>({
      key: searchKey,
      state: {
        init: () => EMPTY,
        apply: (transaction, state) => {
          const change = transaction.getMeta(searchKey) as
            | Partial<SearchState>
            | undefined;
          if (!change && !(transaction.docChanged && state.query)) return state;
          const query = change?.query ?? state.query;
          const ranges = findRanges(transaction.doc, query);
          const active = change?.active ?? state.active;
          return {
            query,
            ranges,
            active: Math.min(active, Math.max(0, ranges.length - 1)),
          };
        },
      },
      props: {
        decorations: (state) => {
          const { ranges, active } = searchKey.getState(state) ?? EMPTY;
          return DecorationSet.create(
            state.doc,
            ranges.map(({ from, to }, index) =>
              Decoration.inline(from, to, {
                class: index === active ? "ed-hit is-active" : "ed-hit",
              }),
            ),
          );
        },
      },
    }),
  ],
});

export const readSearch = (editor: Editor) =>
  searchKey.getState(editor.state) ?? EMPTY;

export const setSearch = (editor: Editor, query: string) =>
  editor.view.dispatch(
    editor.state.tr.setMeta(searchKey, { query, active: 0 }),
  );

/** Nhảy tới kết quả kế tiếp hoặc trước đó, hết thì quay vòng. */
export const stepSearch = (editor: Editor, direction: number) => {
  const { ranges, active } = readSearch(editor);
  if (ranges.length === 0) return;
  const next = (active + direction + ranges.length) % ranges.length;
  editor.view.dispatch(editor.state.tr.setMeta(searchKey, { active: next }));
  editor.view.dom
    .querySelector(".ed-hit.is-active")
    ?.scrollIntoView({ block: "center" });
};

const replace = (editor: Editor, ranges: Range[], text: string) => {
  const { tr } = editor.state;
  // Thay từ cuối lên đầu để các vị trí phía trước không bị lệch
  for (const { from, to } of [...ranges].reverse())
    if (text) tr.insertText(text, from, to);
    else tr.delete(from, to);
  editor.view.dispatch(tr);
};

export const replaceOne = (editor: Editor, text: string) => {
  const { ranges, active } = readSearch(editor);
  if (ranges[active]) replace(editor, [ranges[active]], text);
};

export const replaceAll = (editor: Editor, text: string) => {
  const { ranges } = readSearch(editor);
  if (ranges.length > 0) replace(editor, ranges, text);
  return ranges.length;
};
