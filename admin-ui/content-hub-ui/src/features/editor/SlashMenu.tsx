import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useEditorState, type Editor } from "@tiptap/react";
import { matchesText } from "../../config/features";
import { BLOCKS, readSlash, type Block } from "./blocks";

interface Props {
  editor: Editor;
  /** Khối cần hỏi thêm trước khi chèn. */
  onAsk: (key: string) => void;
}

const GAP = 6;

/** Gõ "/" để chọn khối. Mũi tên để di chuyển, Enter để chèn, Esc để đóng. */
export default function SlashMenu({ editor, onAsk }: Props) {
  const slash = useEditorState({
    editor,
    selector: ({ editor: current }) => readSlash(current),
  });
  const [active, setActive] = useState(0);
  const [lastQuery, setLastQuery] = useState("");
  // Nhấn Esc thì thôi hiện cho đúng dấu "/" đó
  const [closedAt, setClosedAt] = useState<number | null>(null);
  const box = useRef<HTMLUListElement>(null);

  const query = slash?.query ?? "";
  if (query !== lastQuery) {
    setLastQuery(query);
    setActive(0);
  }
  if (!slash && closedAt !== null) setClosedAt(null);

  const blocks = slash
    ? BLOCKS.filter(({ label, words }) =>
        matchesText(`${label} ${words}`, query),
      )
    : [];
  const open = slash !== null && closedAt !== slash.from && blocks.length > 0;

  const insert = (block: Block) => {
    if (!slash) return;
    const chain = editor
      .chain()
      .focus()
      .deleteRange({ from: slash.from, to: slash.from + 1 + query.length });
    if (block.add) block.add(chain).run();
    else {
      chain.run();
      onAsk(block.key);
    }
  };

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (!open || event.isComposing) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step) setActive((active + step + blocks.length) % blocks.length);
    else if (event.key === "Enter" || event.key === "Tab")
      insert(blocks[active]);
    else if (event.key === "Escape") setClosedAt(slash.from);
    else return;
    event.preventDefault();
    event.stopImmediatePropagation();
  });

  useEffect(() => {
    const { dom } = editor.view;
    const listener = (event: KeyboardEvent) => onKey(event);
    dom.addEventListener("keydown", listener, true);
    return () => dom.removeEventListener("keydown", listener, true);
  }, [editor]);

  const from = slash?.from;
  const count = blocks.length;
  useLayoutEffect(() => {
    if (!open || from === undefined) return;
    const place = () => {
      const menu = box.current;
      if (!menu) return;
      const text = editor.view.coordsAtPos(from);
      const { width, height } = menu.getBoundingClientRect();
      const below = text.bottom + GAP + height <= window.innerHeight;
      menu.style.top = `${below ? text.bottom + GAP : Math.max(GAP, text.top - GAP - height)}px`;
      menu.style.left = `${Math.max(GAP, Math.min(text.left, window.innerWidth - width - GAP))}px`;
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, from, count, editor]);

  useEffect(() => {
    box.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;
  return createPortal(
    <ul ref={box} className="ed-slash" role="listbox" aria-label="Chèn khối">
      {blocks.map((block, index) => (
        <li
          key={block.key}
          role="option"
          aria-selected={index === active}
          onMouseMove={() => index !== active && setActive(index)}
          // Giữ con trỏ trong bài, nếu không lệnh chèn sẽ mất vị trí
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => insert(block)}
        >
          <block.icon aria-hidden />
          <span>
            {block.label}
            <small>{block.hint}</small>
          </span>
        </li>
      ))}
    </ul>,
    document.body,
  );
}
