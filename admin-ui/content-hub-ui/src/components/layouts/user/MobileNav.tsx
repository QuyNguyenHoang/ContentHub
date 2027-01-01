import { useCallback, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BsList, BsPlusLg } from "react-icons/bs";
import { getFeature, isActivePath } from "../../../config/features";
import useClickOutside from "../../hooks/useClickOutside";
import CreateLinks from "./CreateLinks";

const LEFT = [
  { key: "home", label: "Trang chủ" },
  { key: "posts", label: "Bài viết" },
];
const RIGHT = [{ key: "portfolio", label: "Hồ sơ" }];

export default function MobileNav({ onMenu }: { onMenu: () => void }) {
  const { pathname } = useLocation();
  const [creating, setCreating] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setCreating(false), []);
  useClickOutside(box, close);

  const link = ({ key, label }: (typeof LEFT)[number]) => {
    const feature = getFeature(key);
    const Icon = feature.icon;
    const active = isActivePath(feature, pathname);
    return (
      <Link
        key={key}
        to={feature.route ?? "/"}
        aria-current={active ? "page" : undefined}
      >
        <Icon aria-hidden />
        {label}
      </Link>
    );
  };

  return (
    <nav className="ux-bottom" aria-label="Điều hướng nhanh">
      {LEFT.map(link)}
      <div
        ref={box}
        className="ux-create"
        onKeyDown={(event) => event.key === "Escape" && close()}
      >
        <button
          type="button"
          aria-label="Tạo mới"
          aria-expanded={creating}
          onClick={() => setCreating((current) => !current)}
        >
          <BsPlusLg aria-hidden />
        </button>
        {creating && (
          <div className="ad-menu-pop">
            <CreateLinks onPick={close} />
          </div>
        )}
      </div>
      {RIGHT.map(link)}
      <button type="button" onClick={onMenu}>
        <BsList aria-hidden />
        Menu
      </button>
    </nav>
  );
}
