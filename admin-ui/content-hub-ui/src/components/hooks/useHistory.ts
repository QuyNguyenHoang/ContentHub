import { useCallback, useState } from "react";

const MAX_STEPS = 50;

/**
 * Giá trị có hoàn tác và làm lại. Các lần đổi cùng `group` liên tiếp (ví dụ kéo một
 * thanh trượt) gộp thành một bước.
 */
export default function useHistory<T>(initial: T) {
  const [state, setState] = useState({
    past: [] as T[],
    value: initial,
    future: [] as T[],
    group: "",
  });

  const set = useCallback((next: T | ((value: T) => T), group = "") => {
    setState((current) => {
      const value =
        typeof next === "function"
          ? (next as (value: T) => T)(current.value)
          : next;
      const same = group !== "" && group === current.group;
      return {
        past: same
          ? current.past
          : [...current.past, current.value].slice(-MAX_STEPS),
        value,
        future: [],
        group,
      };
    });
  }, []);

  const undo = useCallback(
    () =>
      setState((current) =>
        current.past.length === 0
          ? current
          : {
              past: current.past.slice(0, -1),
              value: current.past[current.past.length - 1],
              future: [current.value, ...current.future],
              group: "",
            },
      ),
    [],
  );

  const redo = useCallback(
    () =>
      setState((current) =>
        current.future.length === 0
          ? current
          : {
              past: [...current.past, current.value],
              value: current.future[0],
              future: current.future.slice(1),
              group: "",
            },
      ),
    [],
  );

  return {
    value: state.value,
    set,
    undo,
    redo,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
