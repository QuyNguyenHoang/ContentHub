import { useEffect, useMemo, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { BsChatQuote, BsHighlighter, BsTrash } from "react-icons/bs";
import { IconButton } from "../../components/admin/Button";
import { useLocalStore } from "../../services/localStore";
import {
  addHighlight,
  findNearest,
  highlightStore,
  MAX_TEXT,
  quoteLink,
  type Highlight,
} from "./highlights";
import { mapText, readSelection, toRange } from "./textMap";
import "./Highlighter.css";

interface Props {
  postId: string;
  title: string;
  content: RefObject<HTMLElement | null>;
  /** Đổi khi chữ trong bài vừa được vẽ lại. */
  version: number;
  onNotice: (message: string, color?: "success" | "danger") => void;
}

type Picked = NonNullable<ReturnType<typeof readSelection>>;

const NAME = "post-highlight";
/** Nửa bề ngang thanh nút, để nút không lọt ra ngoài màn hình. */
const HALF_BAR = 152;
const NONE: Highlight[] = [];
const canPaint = typeof CSS !== "undefined" && "highlights" in CSS;

/** Tô sáng đoạn văn và chia sẻ đoạn trích. Chỉ người đọc này thấy, lưu trên trình duyệt. */
export default function Highlighter({
  postId,
  title,
  content,
  version,
  onNotice,
}: Props) {
  const all = useLocalStore(highlightStore);
  const list = all[postId] ?? NONE;
  const [picked, setPicked] = useState<Picked | null>(null);

  useEffect(() => {
    const root = content.current;
    if (!root || !canPaint) return;
    const map = mapText(root);
    const ranges = list.flatMap(({ text, start }) => {
      const at = findNearest(map.text, text, start);
      return at === -1 ? [] : (toRange(map, at, at + text.length) ?? []);
    });
    CSS.highlights.set(NAME, new window.Highlight(...ranges));
    return () => {
      CSS.highlights.delete(NAME);
    };
  }, [content, list, version]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      clearTimeout(timer);
      // Đợi người đọc chọn xong mới hiện nút
      timer = setTimeout(() => {
        const next = content.current && readSelection(content.current);
        setPicked(
          next &&
            next.text.length <= MAX_TEXT &&
            next.box.bottom > 0 &&
            next.box.top < window.innerHeight
            ? next
            : null,
        );
      }, 200);
    };
    // Cuộn xong thì hiện lại ở chỗ mới
    const hide = () => {
      setPicked(null);
      check();
    };
    document.addEventListener("selectionchange", check);
    window.addEventListener("scroll", hide, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", check);
      window.removeEventListener("scroll", hide, true);
    };
  }, [content]);

  const change = (next: Highlight[]) => {
    const saved = highlightStore.set((current) => ({
      ...current,
      [postId]: next,
    }));
    if (!saved) onNotice("Trình duyệt không cho lưu thêm", "danger");
    return saved;
  };

  const done = () => {
    window.getSelection()?.removeAllRanges();
    setPicked(null);
  };

  const mark = () => {
    if (!picked) return;
    const { text, start } = picked;
    if (change(addHighlight(list, { id: crypto.randomUUID(), text, start })))
      onNotice("Đã tô sáng, chỉ bạn thấy trên trình duyệt này");
    done();
  };

  const share = async (text: string) => {
    try {
      await navigator.clipboard.writeText(
        `"${text}"\n${title}\n${quoteLink(window.location.href, text)}`,
      );
      onNotice("Đã sao chép đoạn trích kèm liên kết");
    } catch {
      onNotice("Trình duyệt không cho sao chép", "danger");
    }
    done();
  };

  const jump = ({ text, start }: Highlight) => {
    const root = content.current;
    if (!root) return;
    const map = mapText(root);
    const at = findNearest(map.text, text, start);
    const range = at === -1 ? null : toRange(map, at, at + text.length);
    if (!range) return onNotice("Bài đã sửa, không còn đoạn này", "danger");
    range.startContainer.parentElement?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  const place = useMemo(() => {
    if (!picked) return undefined;
    const { box } = picked;
    return {
      left: Math.min(
        Math.max(box.left + box.width / 2, HALF_BAR),
        window.innerWidth - HALF_BAR,
      ),
      // Màn cảm ứng có sẵn menu của máy ở phía trên đoạn chọn
      top:
        box.top > 130 && !window.matchMedia("(pointer: coarse)").matches
          ? box.top - 52
          : Math.min(box.bottom + 24, window.innerHeight - 120),
    };
  }, [picked]);

  return (
    <>
      {list.length > 0 && (
        <section className="post-marks" aria-labelledby="post-marks-title">
          <h2 id="post-marks-title">Đoạn đã tô sáng</h2>
          <ul>
            {list.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => jump(item)}>
                  {item.text}
                </button>
                <IconButton
                  label="Sao chép đoạn trích"
                  onClick={() => void share(item.text)}
                >
                  <BsChatQuote />
                </IconButton>
                <IconButton
                  label="Bỏ tô sáng"
                  onClick={() =>
                    change(list.filter(({ id }) => id !== item.id))
                  }
                >
                  <BsTrash />
                </IconButton>
              </li>
            ))}
          </ul>
        </section>
      )}
      {picked &&
        createPortal(
          <div
            className="post-pick"
            role="toolbar"
            aria-label="Đoạn đang chọn"
            style={place}
            // Giữ nguyên đoạn đang chọn khi bấm nút
            onMouseDown={(event) => event.preventDefault()}
          >
            {canPaint && (
              <button type="button" onClick={mark}>
                <BsHighlighter aria-hidden /> Tô sáng
              </button>
            )}
            <button type="button" onClick={() => void share(picked.text)}>
              <BsChatQuote aria-hidden /> Sao chép trích đoạn
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
