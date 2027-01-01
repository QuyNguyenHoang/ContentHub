import type { ReactNode } from "react";
import { BsInbox } from "react-icons/bs";

interface Props {
  text?: string;
  hint?: string;
  children?: ReactNode;
}

export default function NotFound({
  text = "No data found",
  hint,
  children,
}: Props) {
  return (
    <div className="ad-state">
      <BsInbox aria-hidden />
      <strong>{text}</strong>
      {hint && <p>{hint}</p>}
      {children}
    </div>
  );
}
