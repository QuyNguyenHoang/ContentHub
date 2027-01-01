import { useRef } from "react";
import { MAX_WIDTH, MIN_WIDTH } from "./tableView";

interface Props {
  header: string;
  /** Bề rộng đã chọn. Chưa chọn thì đo trên màn hình. */
  width: number | undefined;
  onResize: (width: number) => void;
}

const STEP = 20;
const limit = (width: number) =>
  Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width)));

/** Thanh kéo ở mép phải tiêu đề cột. Dùng được bằng phím trái, phải. */
export default function ColumnResizer({ header, width, onResize }: Props) {
  const start = useRef<{ x: number; width: number } | null>(null);
  const widthOf = (element: Element) =>
    width ?? element.closest("th")?.getBoundingClientRect().width ?? MIN_WIDTH;

  return (
    <span
      role="separator"
      aria-orientation="vertical"
      aria-label={`Resize ${header}`}
      tabIndex={0}
      className="ad-resizer"
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = {
          x: event.clientX,
          width: widthOf(event.currentTarget),
        };
      }}
      onPointerMove={(event) => {
        if (start.current)
          onResize(
            limit(start.current.width + event.clientX - start.current.x),
          );
      }}
      onPointerUp={() => (start.current = null)}
      onPointerCancel={() => (start.current = null)}
      onKeyDown={(event) => {
        const step = { ArrowLeft: -STEP, ArrowRight: STEP }[event.key];
        if (!step) return;
        event.preventDefault();
        onResize(limit(widthOf(event.currentTarget) + step));
      }}
    />
  );
}
