import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { BsXLg } from "react-icons/bs";
import { IconButton } from "./Button";

interface Props {
  title: string;
  description?: ReactNode;
  kind?: "dialog" | "drawer";
  size?: "sm" | "lg" | "xl";
  /** Đang lưu: khoá nút đóng và phím Esc. */
  busy?: boolean;
  flush?: boolean;
  closeOnBackdrop?: boolean;
  onClose: () => void;
  /** Có giá trị thì cả cửa sổ là một biểu mẫu, bấm Enter để gửi. */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  footer?: ReactNode;
  children: ReactNode;
}

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]';

export default function Modal({
  title,
  description,
  kind = "dialog",
  size,
  busy = false,
  flush = false,
  closeOnBackdrop = false,
  onClose,
  onSubmit,
  footer,
  children,
}: Props) {
  const titleId = useId();
  const overlay = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLFormElement>(null);

  const closeOnEscape = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (event.key !== "Escape" || busy) return;
    // Nhiều cửa sổ chồng nhau thì chỉ đóng cái trên cùng
    const all = document.querySelectorAll(".ad-overlay");
    if (all[all.length - 1] === overlay.current) onClose();
  });

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const box = panel.current;
    if (box && !box.contains(document.activeElement))
      (box.querySelector<HTMLElement>("[data-autofocus]") ?? box).focus();

    const onKeyDown = (event: globalThis.KeyboardEvent) => closeOnEscape(event);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previous?.focus();
    };
  }, []);

  const keepFocusInside = (event: KeyboardEvent) => {
    if (event.key !== "Tab" || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === panel.current)) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  // Hai thẻ nhận cùng bộ thuộc tính, chỉ khác tên
  const Panel = (onSubmit ? "form" : "div") as "form";

  return createPortal(
    <div
      ref={overlay}
      className={`ad-overlay is-${kind}`}
      // Sự kiện React đi xuyên portal, chặn lại để không kích hoạt dòng bảng bên dưới
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={(event) => event.stopPropagation()}
      onMouseDown={(event) => {
        if (closeOnBackdrop && !busy && event.target === event.currentTarget)
          onClose();
      }}
      onKeyDown={keepFocusInside}
    >
      <Panel
        ref={panel}
        className={`ad-dialog ${size ? `is-${size}` : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onSubmit={onSubmit}
      >
        <header>
          <div>
            <h2 id={titleId}>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <IconButton label="Close" onClick={onClose} disabled={busy}>
            <BsXLg />
          </IconButton>
        </header>
        <div className={`ad-dialog-body ${flush ? "is-flush" : ""}`}>
          {children}
        </div>
        {footer && <footer>{footer}</footer>}
      </Panel>
    </div>,
    document.body,
  );
}
