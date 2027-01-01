import type { ReactNode } from "react";
import {
  BsCheckCircleFill,
  BsClockFill,
  BsPencilFill,
  BsXCircleFill,
} from "react-icons/bs";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "accent";

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
}

export default function Badge({ tone, children }: BadgeProps) {
  return (
    <span className={`ad-badge ${tone ? `is-${tone}` : ""}`}>{children}</span>
  );
}

const POST_STATUS_STYLE: Record<string, { tone?: BadgeTone; icon: ReactNode }> =
  {
    Published: { tone: "success", icon: <BsCheckCircleFill aria-hidden /> },
    Pending: { tone: "warning", icon: <BsClockFill aria-hidden /> },
    Rejected: { tone: "danger", icon: <BsXCircleFill aria-hidden /> },
    Draft: { icon: <BsPencilFill aria-hidden /> },
  };

export function PostStatusBadge({ status }: { status: string | null }) {
  const style = POST_STATUS_STYLE[status ?? ""];
  return (
    <Badge tone={style?.tone}>
      {style?.icon}
      {status || "Unknown"}
    </Badge>
  );
}
