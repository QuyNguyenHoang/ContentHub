import { useEffect, useMemo, useState, type RefObject } from "react";
import { decorate } from "./decorate";

/**
 * Tô màu code và vẽ công thức trong phần tử đang hiện `markup`.
 * `version` tăng khi vẽ xong, để phần khác biết chữ trong bài đã ổn định.
 */
export default function useDecorate(
  root: RefObject<HTMLElement | null>,
  html: string,
) {
  const [version, setVersion] = useState(0);
  // React ghi lại nội dung mỗi khi nhận đối tượng mới, làm mất phần đã tô
  const markup = useMemo(() => ({ __html: html }), [html]);
  useEffect(() => {
    if (!root.current || !html) return;
    let stopped = false;
    void decorate(root.current).then(() => {
      if (!stopped) setVersion((count) => count + 1);
    });
    return () => {
      stopped = true;
    };
  }, [root, html]);
  return { markup, version };
}
