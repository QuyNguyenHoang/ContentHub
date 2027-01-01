import { useCallback, useState } from "react";
import Toast from "./Toast";

interface ToastAction {
  label: string;
  run: () => void;
}

/** `notify("Saved")` hoặc `notify("Could not save", "danger")`, rồi đặt `toast` vào trang. */
export default function useToast() {
  const [state, setState] = useState<{
    message: string;
    color: string;
    shown: boolean;
    action?: ToastAction;
  }>({ message: "", color: "success", shown: false });

  const notify = useCallback(
    (
      message: string,
      color: "success" | "danger" = "success",
      action?: ToastAction,
    ) => setState({ message, color, shown: true, action }),
    [],
  );
  const close = useCallback(
    () => setState((current) => ({ ...current, shown: false })),
    [],
  );

  const toast = (
    <Toast
      showToast={state.shown}
      message={state.message}
      alertColor={state.color}
      onClose={close}
      action={state.action}
    />
  );

  return { notify, toast };
}
