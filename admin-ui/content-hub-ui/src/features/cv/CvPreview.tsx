import { useEffect, useRef, useState } from "react";
import CvPaper from "./CvPaper";
import type { Cv } from "./cvStore";

const MM = 96 / 25.4; // số điểm ảnh của một milimét theo chuẩn CSS
const WIDTH = 210 * MM;
const MARGINS = 28 * MM;
const PAGE = 297 * MM - MARGINS;

/** Tờ A4 thu nhỏ cho vừa khung, kèm số trang khi in. */
export default function CvPreview({ cv }: { cv: Cv }) {
  const frame = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 1, height: 0, used: 0 });

  useEffect(() => {
    const paper = sheet.current?.firstElementChild as HTMLElement | null;
    if (!frame.current || !sheet.current || !paper) return;
    const observer = new ResizeObserver(() => {
      if (!frame.current || !sheet.current) return;
      setSize({
        scale: Math.min(1, frame.current.clientWidth / WIDTH),
        height: sheet.current.offsetHeight,
        used: paper.offsetHeight - MARGINS,
      });
    });
    [frame.current, sheet.current, paper].forEach((element) =>
      observer.observe(element),
    );
    return () => observer.disconnect();
  }, []);

  const pages = Math.max(1, Math.ceil((size.used - 1) / PAGE));
  const over = Math.round(((size.used - PAGE) / PAGE) * 100);
  return (
    <div className="cb-preview">
      <p role="status" data-long={pages > 1 || undefined}>
        {pages === 1
          ? "Vừa một trang A4."
          : pages === 2 && over < 25
            ? `Tràn sang trang 2 khoảng ${Math.max(1, over)}%. Bỏ bớt chữ hoặc chọn mẫu Gọn.`
            : `Dài khoảng ${pages} trang A4.`}
      </p>
      <div ref={frame} style={{ height: size.height * size.scale }}>
        <div
          ref={sheet}
          className="cb-sheet"
          style={{ transform: `scale(${size.scale})` }}
        >
          <CvPaper cv={cv} />
        </div>
      </div>
    </div>
  );
}
