import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { getFeature } from "../../config/features";
import HeaderMenu from "../layouts/store/header/HeaderMenu";
import SoonBadge from "./SoonBadge";

interface Props {
  /** Mã chức năng trong config/features. */
  feature: string;
  children?: ReactNode;
}

/** Nút cho chức năng chưa có: bấm vào sẽ giải thích thay vì không làm gì. */
export default function SoonButton({ feature: key, children }: Props) {
  const feature = getFeature(key);
  return (
    <HeaderMenu
      label={`${feature.label}, sắp có`}
      buttonClass="ad-btn"
      button={
        <>
          {children ?? feature.label}
          <SoonBadge />
        </>
      }
    >
      {(close) => (
        <div className="ui-soon-pop">
          <strong>{feature.label}</strong>
          <p>{feature.description}</p>
          <Link to="/roadmap" onClick={close}>
            Xem lộ trình
          </Link>
        </div>
      )}
    </HeaderMenu>
  );
}
