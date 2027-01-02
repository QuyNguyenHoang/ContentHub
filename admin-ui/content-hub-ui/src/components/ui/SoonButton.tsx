import type { ReactNode } from "react";
import { canSeeSoon, getFeature } from "../../config/features";
import useRoles from "../hooks/useRoles";
import SoonTip from "./SoonTip";

interface Props {
  /** Mã chức năng trong config/features. */
  feature: string;
  children?: ReactNode;
}

/** Nút cho chức năng chưa có: bấm vào sẽ giải thích thay vì không làm gì. */
export default function SoonButton({ feature: key, children }: Props) {
  const { label, description } = getFeature(key);
  if (!canSeeSoon(useRoles())) return null;
  return (
    <SoonTip
      name={label}
      text={description}
      to="/roadmap"
      linkLabel="Xem lộ trình"
    >
      {children}
    </SoonTip>
  );
}
