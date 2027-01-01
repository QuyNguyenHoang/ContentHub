import { useCallback, useRef, useState, type ReactNode } from "react";
import useClickOutside from "../../../hooks/useClickOutside";

interface Props {
  label: string;
  buttonClass: string;
  button: ReactNode;
  children: (close: () => void) => ReactNode;
}

/** Nút mở ra một danh sách nhỏ. Bấm ra ngoài hoặc nhấn Esc để đóng. */
export default function HeaderMenu({
  label,
  buttonClass,
  button,
  children,
}: Props) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(box, close);

  return (
    <div
      ref={box}
      className="ad-menu"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        close();
        trigger.current?.focus();
      }}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          close();
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={buttonClass}
        aria-label={label}
        aria-expanded={open}
        title={label}
        onClick={() => setOpen((current) => !current)}
      >
        {button}
      </button>
      {open && <div className="ad-menu-pop">{children(close)}</div>}
    </div>
  );
}
