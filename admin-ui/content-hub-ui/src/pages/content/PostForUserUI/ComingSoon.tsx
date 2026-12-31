import type { ReactNode } from "react";
import "./ComingSoon.css";

interface Props {
  title: string;
  description?: string;
  /** Bật khi đã nối chức năng: bỏ nhãn "Soon" và mở khóa các ô bên trong. */
  ready?: boolean;
  children?: ReactNode;
}

export function SoonBadge() {
  return <span className="soon-badge">Soon</span>;
}

/** Khung cho chức năng đã có giao diện nhưng chưa có xử lý. */
export default function ComingSoon({
  title,
  description,
  ready = false,
  children,
}: Props) {
  return (
    <fieldset className="soon" disabled={!ready}>
      <legend>
        {title}
        {!ready && <SoonBadge />}
      </legend>
      {description && <small>{description}</small>}
      {children}
    </fieldset>
  );
}
