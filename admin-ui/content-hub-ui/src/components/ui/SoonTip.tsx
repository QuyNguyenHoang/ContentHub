import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import HeaderMenu from "../layouts/store/header/HeaderMenu";
import SoonBadge from "./SoonBadge";

interface Props {
  name: string;
  text: string;
  points?: string[];
  to: string;
  linkLabel: string;
  children?: ReactNode;
}

/** Nút Soon: bấm vào chỉ mở lời giải thích, không gọi máy chủ. */
export default function SoonTip({
  name,
  text,
  points,
  to,
  linkLabel,
  children,
}: Props) {
  return (
    <HeaderMenu
      label={`${name}, sắp có`}
      buttonClass="ad-btn"
      button={
        <>
          {children ?? name}
          <SoonBadge />
        </>
      }
    >
      {(close) => (
        <div className="ui-soon-pop">
          <strong>{name}</strong>
          <p>{text}</p>
          {points && (
            <ul>
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
          <Link to={to} onClick={close}>
            {linkLabel}
          </Link>
        </div>
      )}
    </HeaderMenu>
  );
}
