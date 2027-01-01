import type { ReactNode } from "react";
import { BsInbox } from "react-icons/bs";

interface Props {
  icon?: ReactNode;
  title: string;
  hint?: string;
  children?: ReactNode;
}

export default function EmptyState({ icon, title, hint, children }: Props) {
  return (
    <div className="ad-state">
      {icon ?? <BsInbox aria-hidden />}
      <strong>{title}</strong>
      {hint && <p>{hint}</p>}
      {children}
    </div>
  );
}
