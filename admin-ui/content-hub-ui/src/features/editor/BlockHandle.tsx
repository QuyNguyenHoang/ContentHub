import { useEffect, useRef, useState } from "react";
import { NodeSelection } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
import type { Editor } from "@tiptap/react";
import { BsGripVertical } from "react-icons/bs";

interface Target {
  pos: number;
  element: HTMLElement;
  top: number;
  left: number;
}

const WIDTH = 26;

const setDragging = (view: EditorView, value: EditorView["dragging"]) => {
  view.dragging = value;
};

/** Tay cầm bên trái khối đang rê chuột. Bàn phím dùng Alt và mũi tên lên, xuống. */
export default function BlockHandle({ editor }: { editor: Editor }) {
  const [target, setTarget] = useState<Target | null>(null);
  const dragging = useRef(false);

  useEffect(() => {
    const { view } = editor;
    const find = (event: MouseEvent) => {
      if (dragging.current) return;
      const box = view.dom.getBoundingClientRect();
      const inside =
        event.clientX > box.left - WIDTH * 1.5 &&
        event.clientX < box.right &&
        event.clientY > box.top &&
        event.clientY < box.bottom;
      const element = inside
        ? ([...view.dom.children].find((child) => {
            const { top, bottom } = child.getBoundingClientRect();
            return event.clientY >= top - 4 && event.clientY <= bottom + 4;
          }) as HTMLElement | undefined)
        : undefined;
      if (!element) return setTarget(null);
      const $pos = editor.state.doc.resolve(view.posAtDOM(element, 0));
      const pos = $pos.depth > 0 ? $pos.before(1) : $pos.pos;
      const { top } = element.getBoundingClientRect();
      setTarget((current) =>
        current?.pos === pos && current.top === top
          ? current
          : { pos, element, top, left: box.left - WIDTH },
      );
    };
    const hide = () => setTarget(null);
    document.addEventListener("mousemove", find);
    window.addEventListener("scroll", hide, true);
    editor.on("update", hide);
    return () => {
      document.removeEventListener("mousemove", find);
      window.removeEventListener("scroll", hide, true);
      editor.off("update", hide);
    };
  }, [editor]);

  if (!target) return null;
  return (
    <span
      className="ed-grip"
      draggable
      aria-hidden
      title="Kéo để di chuyển khối (hoặc Alt + ↑ ↓)"
      style={{ top: target.top, left: Math.max(0, target.left) }}
      onDragStart={(event) => {
        const { view, state } = editor;
        dragging.current = true;
        const selection = NodeSelection.create(state.doc, target.pos);
        view.dispatch(state.tr.setSelection(selection));
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/html", target.element.outerHTML);
        event.dataTransfer.setDragImage(target.element, 0, 0);
        // ProseMirror tự chuyển khối khi thả nếu biết đang kéo gì
        setDragging(view, { slice: selection.content(), move: true });
      }}
      onDragEnd={() => {
        dragging.current = false;
        setDragging(editor.view, null);
        setTarget(null);
      }}
    >
      <BsGripVertical />
    </span>
  );
}
