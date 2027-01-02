import { useEffect, type CSSProperties } from "react";
import {
  BsCheckCircleFill,
  BsExclamationCircleFill,
  BsXLg,
} from "react-icons/bs";
import "./Toast.css";

interface ToastProps {
  showToast: boolean;
  message: string;
  alertColor: string;
  onClose: () => void;
  /** Ví dụ nút hoàn tác. */
  action?: { label: string; run: () => void };
}

/** Máy chủ có lúc trả lỗi dạng đối tượng, đưa thẳng vào JSX sẽ làm trắng trang. */
const readMessage = (message: unknown): string => {
  if (typeof message === "string") return message;
  const detail = message as { message?: unknown; title?: unknown } | null;
  const text = detail?.message ?? detail?.title;
  return typeof text === "string" ? text : "Something went wrong. Try again.";
};

export default function Toast({
  showToast,
  message,
  alertColor,
  onClose,
  action,
}: ToastProps) {
  // Có nút hoàn tác thì để lâu hơn cho kịp bấm
  const duration = action ? 7000 : 3000;

  useEffect(() => {
    if (!showToast) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [showToast, message, duration, onClose]);

  if (!showToast) return null;

  const isError = alertColor === "danger";

  return (
    <div
      className={`toast show ad-toast ${isError ? "is-error" : ""}`}
      style={{
        position: "fixed",
        bottom: "calc(20px + var(--ux-bottom, 0px))",
        right: 20,
        zIndex: 9999,
      }}
      role={isError ? "alert" : "status"}
    >
      {isError ? (
        <BsExclamationCircleFill aria-hidden />
      ) : (
        <BsCheckCircleFill aria-hidden />
      )}
      <p>{readMessage(message)}</p>
      {action && (
        <button
          type="button"
          className="ad-toast-action"
          onClick={() => {
            action.run();
            onClose();
          }}
        >
          {action.label}
        </button>
      )}
      <button type="button" aria-label="Close notification" onClick={onClose}>
        <BsXLg aria-hidden />
      </button>
      <span
        key={`${readMessage(message)}-${duration}`}
        className="ad-toast-time"
        style={{ "--toast-time": `${duration}ms` } as CSSProperties}
      />
    </div>
  );
}
