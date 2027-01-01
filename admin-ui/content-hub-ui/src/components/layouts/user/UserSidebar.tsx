import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BsChevronDown,
  BsPin,
  BsPinAngleFill,
  BsShieldLock,
  BsXLg,
} from "react-icons/bs";
import {
  canUse,
  FEATURES,
  isActivePath,
  userMenu,
  type Feature,
  type Role,
} from "../../../config/features";
import { useLocalStore } from "../../../services/localStore";
import {
  closedGroupsStore,
  pinnedStore,
  toggleItem,
} from "../../../services/shellStore";
import { IconButton } from "../../admin/Button";
import SoonBadge from "../../ui/SoonBadge";

interface Props {
  roles: Role[];
  collapsed: boolean;
  open: boolean;
  onClose: () => void;
}

export default function UserSidebar({
  roles,
  collapsed,
  open,
  onClose,
}: Props) {
  const { pathname } = useLocation();
  const pinned = useLocalStore(pinnedStore);
  const closed = useLocalStore(closedGroupsStore);
  const sidebar = useRef<HTMLElement>(null);
  const [tip, setTip] = useState<{ text: string; top: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    sidebar.current
      ?.querySelector<HTMLElement>(".ad-side-close button")
      ?.focus();
    return () => previous?.focus();
  }, [open]);

  const showTip = (text: string, element: HTMLElement) => {
    if (!collapsed) return;
    const { top, height } = element.getBoundingClientRect();
    setTip({ text, top: top + height / 2 });
  };

  const item = (feature: Feature) => {
    const { key, label, route = "/", icon: Icon, status } = feature;
    const isPinned = pinned.includes(key);
    const active = isActivePath(feature, pathname);
    return (
      <li key={key} className="ux-item">
        <Link
          to={route}
          className={active ? "active" : undefined}
          aria-current={active ? "page" : undefined}
          onClick={() => {
            setTip(null);
            onClose();
          }}
          onMouseEnter={(event) => showTip(label, event.currentTarget)}
          onMouseLeave={() => setTip(null)}
          onFocus={(event) => showTip(label, event.currentTarget)}
          onBlur={() => setTip(null)}
        >
          <Icon aria-hidden />
          <span>{label}</span>
          {status === "soon" && <SoonBadge />}
        </Link>
        <button
          type="button"
          className="ux-pin"
          aria-pressed={isPinned}
          aria-label={isPinned ? `Bỏ ghim ${label}` : `Ghim ${label}`}
          title={isPinned ? "Bỏ ghim" : "Ghim lên đầu"}
          onClick={() => pinnedStore.set((list) => toggleItem(list, key))}
        >
          {isPinned ? <BsPinAngleFill aria-hidden /> : <BsPin aria-hidden />}
        </button>
      </li>
    );
  };

  const pinnedItems = pinned.flatMap((key) => {
    const feature = FEATURES.find((other) => other.key === key);
    return feature?.route && canUse(feature, roles) ? [feature] : [];
  });

  return (
    <>
      {open && <div className="ad-backdrop" onClick={onClose} />}
      <aside
        ref={sidebar}
        id="user-menu"
        className={`ad-sidebar ${open ? "is-open" : ""}`}
      >
        <div className="ad-side-head">
          <Link className="ad-brand" to="/home" onClick={onClose}>
            <img src="/learning.png" alt="" />
            <span>ContentHub</span>
          </Link>
          <span className="ad-side-close">
            <IconButton label="Đóng menu" onClick={onClose}>
              <BsXLg />
            </IconButton>
          </span>
        </div>

        <nav className="ad-nav ux-nav" aria-label="Menu chính">
          {pinnedItems.length > 0 && (
            <div>
              <h2>Đã ghim</h2>
              <ul>{pinnedItems.map(item)}</ul>
            </div>
          )}
          {userMenu(roles).map(({ title, items }) => {
            // Thu gọn thì chỉ còn biểu tượng, không có chỗ để mở nhóm
            const isClosed = !collapsed && closed.includes(title);
            return (
              <div key={title}>
                <h2>
                  <button
                    type="button"
                    aria-expanded={!isClosed}
                    onClick={() =>
                      closedGroupsStore.set((list) => toggleItem(list, title))
                    }
                  >
                    {title}
                    <BsChevronDown aria-hidden />
                  </button>
                </h2>
                {!isClosed && <ul>{items.map(item)}</ul>}
              </div>
            );
          })}
        </nav>

        {roles.includes("admin") && (
          <div className="ad-nav is-foot">
            <ul>
              <li>
                <Link
                  to="/admin"
                  onMouseEnter={(event) =>
                    showTip("Trang quản trị", event.currentTarget)
                  }
                  onMouseLeave={() => setTip(null)}
                >
                  <BsShieldLock aria-hidden />
                  <span>Trang quản trị</span>
                </Link>
              </li>
            </ul>
          </div>
        )}
      </aside>
      {collapsed && tip && (
        <div className="ad-tip" style={{ top: tip.top }} aria-hidden>
          {tip.text}
        </div>
      )}
    </>
  );
}
