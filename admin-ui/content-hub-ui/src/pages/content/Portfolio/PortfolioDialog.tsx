import { useLayoutEffect, useRef, type ReactNode } from "react";
import { BsXLg } from "react-icons/bs";

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
  small?: boolean;
}

/** Hộp thoại dùng thẻ <dialog>: trình duyệt tự giữ tiêu điểm và đóng bằng phím Esc. */
export default function PortfolioDialog({
  title,
  onClose,
  children,
  small = false,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  // Đóng trước khi thẻ bị gỡ thì trình duyệt mới trả tiêu điểm về nút đã mở hộp thoại
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={small ? "pf-dialog is-small" : "pf-dialog"}
      aria-labelledby="pf-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div>
        <header>
          <h2 id="pf-dialog-title">{title}</h2>
          <button
            type="button"
            className="pf-icon"
            aria-label="Close"
            onClick={onClose}
          >
            <BsXLg aria-hidden="true" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
