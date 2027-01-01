import { mergeAttributes, Node } from "@tiptap/core";
import { drawMath } from "../content-blocks/decorate";

/** Công thức LaTeX đứng riêng một dòng. Chữ gốc nằm trong thẻ để nơi khác vẫn đọc được. */
export const MathBlock = Node.create({
  name: "mathBlock",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({
    latex: {
      default: "",
      parseHTML: (element) => element.getAttribute("data-latex") ?? "",
      renderHTML: ({ latex }) => ({ "data-latex": latex }),
    },
  }),
  parseHTML: () => [{ tag: "div[data-latex]" }],
  renderHTML: ({ node, HTMLAttributes }) => [
    "div",
    mergeAttributes(HTMLAttributes),
    String(node.attrs.latex),
  ],
  renderText: ({ node }) => String(node.attrs.latex),
  renderMarkdown: (node) => `$$\n${node.attrs?.latex ?? ""}\n$$`,
  addNodeView: () => (props) => {
    const dom = document.createElement("div");
    dom.className = "ed-math";
    dom.title = "Bấm đúp để sửa công thức";
    const draw = (latex: string) => {
      dom.textContent = latex;
      void drawMath(dom, latex).catch(() => undefined);
    };
    let current = String(props.node.attrs.latex);
    draw(current);
    return {
      dom,
      update: (node) => {
        if (node.type.name !== "mathBlock") return false;
        if (node.attrs.latex !== current)
          draw((current = String(node.attrs.latex)));
        return true;
      },
      ignoreMutation: () => true,
    };
  },
});

/** Video YouTube. Bài chỉ lưu mã video, trang đọc tự dựng khung phát. */
export const VideoBlock = Node.create({
  name: "videoBlock",
  group: "block",
  atom: true,
  draggable: true,
  addAttributes: () => ({
    youtube: {
      default: "",
      parseHTML: (element) => element.getAttribute("data-youtube") ?? "",
      renderHTML: ({ youtube }) => ({ "data-youtube": youtube }),
    },
  }),
  parseHTML: () => [{ tag: "div[data-youtube]" }],
  renderHTML: ({ node, HTMLAttributes }) => [
    "div",
    mergeAttributes(HTMLAttributes),
    [
      "a",
      { href: `https://www.youtube.com/watch?v=${node.attrs.youtube}` },
      "Xem video trên YouTube",
    ],
  ],
  renderMarkdown: (node) =>
    `[Xem video trên YouTube](https://www.youtube.com/watch?v=${node.attrs?.youtube ?? ""})`,
  addNodeView: () => (props) => {
    const dom = document.createElement("div");
    dom.className = "ed-video";
    const picture = document.createElement("img");
    picture.src = `https://i.ytimg.com/vi/${encodeURIComponent(String(props.node.attrs.youtube))}/hqdefault.jpg`;
    picture.alt = "Video YouTube";
    picture.draggable = false;
    const note = document.createElement("span");
    note.textContent = "Video YouTube, phát được khi xem trước hoặc đọc bài";
    dom.append(picture, note);
    return { dom };
  },
});

/** Chú thích cuối trang. Bài lưu nội dung ngay tại chỗ, trang đọc đánh số và gom xuống cuối. */
export const Footnote = Node.create({
  name: "footnote",
  group: "inline",
  inline: true,
  atom: true,
  addAttributes: () => ({
    note: {
      default: "",
      parseHTML: (element) => element.getAttribute("data-note") ?? "",
      renderHTML: ({ note }) => ({ "data-note": note, title: note }),
    },
  }),
  parseHTML: () => [{ tag: "sup[data-note]" }],
  renderHTML: ({ HTMLAttributes }) => ["sup", mergeAttributes(HTMLAttributes)],
  renderText: ({ node }) => ` (${node.attrs.note})`,
  renderMarkdown: (node) => ` (${node.attrs?.note ?? ""})`,
});
