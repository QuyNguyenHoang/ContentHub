const SKIP = ".post-code-lines, button, [data-latex], iframe";

/** Các mẩu chữ thật của bài, bỏ số dòng, nút và công thức đã vẽ. */
const readNodes = (root: HTMLElement) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: { node: Text; start: number }[] = [];
  let text = "";
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node.parentElement?.closest(SKIP)) continue;
    nodes.push({ node, start: text.length });
    text += node.data;
  }
  return { nodes, text };
};

export type TextMap = ReturnType<typeof readNodes>;
export const mapText = readNodes;

export const toRange = ({ nodes }: TextMap, start: number, end: number) => {
  const at = (place: number, isEnd: boolean) =>
    nodes
      .filter(({ start: from }) => (isEnd ? from < place : from <= place))
      .at(-1);
  const first = at(start, false);
  const last = at(end, true);
  if (!first || !last) return null;
  const range = document.createRange();
  range.setStart(first.node, start - first.start);
  range.setEnd(last.node, end - last.start);
  return range;
};

/** Đoạn đang chọn tính theo chữ của bài, null khi chọn ra ngoài bài. */
export const readSelection = (root: HTMLElement) => {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0)
    return null;
  const range = selection.getRangeAt(0);
  if (!root.contains(range.commonAncestorContainer)) return null;
  const map = readNodes(root);
  const inside = map.nodes.filter(({ node }) => range.intersectsNode(node));
  const first = inside[0];
  const last = inside.at(-1);
  if (!first || !last) return null;
  const start =
    first.start + (range.startContainer === first.node ? range.startOffset : 0);
  const end =
    last.start +
    (range.endContainer === last.node ? range.endOffset : last.node.length);
  const raw = map.text.slice(start, end);
  const text = raw.trim();
  return text
    ? {
        text,
        start: start + raw.indexOf(text),
        box: range.getBoundingClientRect(),
      }
    : null;
};
