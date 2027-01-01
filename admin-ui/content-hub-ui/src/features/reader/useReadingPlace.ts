import { useEffect, useState } from "react";
import { placeStore, rememberPlace } from "./readerStore";

const WAIT = 400;

const range = (element: HTMLElement) => {
  const { top, height } = element.getBoundingClientRect();
  return {
    start: top + window.scrollY,
    length: Math.max(1, height - window.innerHeight),
  };
};

/** Nhớ chỗ đang đọc. Trả về vị trí lần trước để hỏi người đọc có muốn quay lại không. */
export default function useReadingPlace(
  postId: string,
  selector: string,
  ready: boolean,
) {
  const [last] = useState(() => placeStore.get()[postId] ?? 0);

  useEffect(() => {
    if (!ready) return;
    let timer = 0;
    const save = () => {
      const article = document.querySelector<HTMLElement>(selector);
      if (!article) return;
      const { start, length } = range(article);
      const place = (window.scrollY - start) / length;
      // Vừa mở trang thì chưa ghi, tránh xóa mất vị trí cũ
      placeStore.set((places) => rememberPlace(places, postId, place));
    };
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(save, WAIT);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [postId, selector, ready]);

  const resume = () => {
    const article = document.querySelector<HTMLElement>(selector);
    if (!article) return;
    const { start, length } = range(article);
    window.scrollTo({ top: start + length * last });
  };

  return { last, resume };
}
