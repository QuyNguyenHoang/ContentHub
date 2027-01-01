import { useEffect, useState } from "react";
import type { PostHeading } from "../../pages/content/PostForUserUI/postContent";

const OFFSET = 120;

/** Tiêu đề của phần đang đọc, để tô đậm trong mục lục. */
export default function useActiveHeading(headings: PostHeading[]) {
  const [active, setActive] = useState("");

  useEffect(() => {
    if (headings.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const passed = headings.filter(({ id }) => {
        const element = document.getElementById(id);
        return element && element.getBoundingClientRect().top <= OFFSET;
      });
      setActive(passed[passed.length - 1]?.id ?? "");
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [headings]);

  return active;
}
