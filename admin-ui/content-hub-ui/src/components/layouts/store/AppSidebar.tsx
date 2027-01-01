import { memo, useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { BsBoxArrowUpRight, BsXLg } from "react-icons/bs";
import { IconButton } from "../../admin/Button";
import navigation, { type NavItem } from "./nav";

interface Props {
  collapsed: boolean;
  open: boolean;
  onClose: () => void;
}

const SITE_LINK: NavItem = {
  name: "View site",
  to: "/",
  icon: <BsBoxArrowUpRight />,
  description: "",
  exact: true,
};

const AppSidebar = ({ collapsed, open, onClose }: Props) => {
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

  const link = (item: NavItem) => (
    <li key={item.to}>
      <NavLink
        to={item.to}
        end={item.exact}
        onClick={() => {
          setTip(null);
          onClose();
        }}
        onMouseEnter={(event) => showTip(item.name, event.currentTarget)}
        onMouseLeave={() => setTip(null)}
        onFocus={(event) => showTip(item.name, event.currentTarget)}
        onBlur={() => setTip(null)}
      >
        {item.icon}
        <span>{item.name}</span>
      </NavLink>
    </li>
  );

  return (
    <>
      {open && <div className="ad-backdrop" onClick={onClose} />}
      <aside ref={sidebar} className={`ad-sidebar ${open ? "is-open" : ""}`}>
        <div className="ad-side-head">
          <Link className="ad-brand" to="/admin" onClick={onClose}>
            <img src="/learning.png" alt="" />
            <span>
              ContentHub
              <small>Admin</small>
            </span>
          </Link>
          <span className="ad-side-close">
            <IconButton label="Close menu" onClick={onClose}>
              <BsXLg />
            </IconButton>
          </span>
        </div>

        <nav className="ad-nav" aria-label="Admin">
          {navigation.map((group) => (
            <div key={group.title}>
              <h2>{group.title}</h2>
              <ul>{group.items.map(link)}</ul>
            </div>
          ))}
        </nav>

        <div className="ad-nav is-foot">
          <ul>{link(SITE_LINK)}</ul>
        </div>
      </aside>
      {collapsed && tip && (
        <div className="ad-tip" style={{ top: tip.top }} aria-hidden>
          {tip.text}
        </div>
      )}
    </>
  );
};

export default memo(AppSidebar);
