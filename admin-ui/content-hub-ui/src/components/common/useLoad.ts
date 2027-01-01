import { useCallback, useEffect, useRef, useState } from "react";

export type LoadState = "loading" | "ready" | "error";

export interface Loaded<T> {
  /** Vẫn giữ số cũ trong lúc tải lại để trang không nháy. */
  data: T | null;
  state: LoadState;
  reload: () => Promise<void>;
}

/** `load` phải được bọc useCallback hoặc khai báo ngoài component. */
export default function useLoad<T>(load: () => Promise<T>): Loaded<T> {
  const [result, setResult] = useState<{
    load: () => Promise<T>;
    data: T | null;
    state: LoadState;
  }>({ load, data: null, state: "loading" });
  const latest = useRef(0);

  const start = useCallback(() => {
    const request = ++latest.current;
    return load().then(
      (data) => {
        // Bỏ qua khi đã có lần tải mới hơn
        if (request === latest.current)
          setResult({ load, data, state: "ready" });
      },
      (error) => {
        if (request !== latest.current) return;
        console.error("Load failed:", error);
        setResult({ load, data: null, state: "error" });
      },
    );
  }, [load]);

  useEffect(() => {
    void start();
  }, [start]);

  const reload = useCallback(() => {
    setResult((current) => ({ ...current, state: "loading" }));
    return start();
  }, [start]);

  return {
    data: result.data,
    // Vừa đổi sang nguồn khác thì kết quả cũ không còn được tính là xong
    state: result.load === load ? result.state : "loading",
    reload,
  };
}
