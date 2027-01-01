import { Link, NavLink, useLocation } from "react-router-dom";
import {
  BsBell,
  BsBoxArrowRight,
  BsCheck2,
  BsChevronDown,
  BsLayoutSidebar,
  BsPersonCircle,
  BsPersonVcard,
  BsPlusLg,
  BsSearch,
  BsShieldLock,
} from "react-icons/bs";
import { findByPath, menuTitle, type Role } from "../../../config/features";
import type { TokenPayload } from "../../../api/extensions/decodeToken";
import Avatar from "../../admin/Avatar";
import { IconButton } from "../../admin/Button";
import HeaderMenu from "../store/header/HeaderMenu";
import CreateLinks from "./CreateLinks";
import { THEMES, type ThemeControl } from "./themes";

interface Props extends ThemeControl {
  user: TokenPayload | null;
  roles: Role[];
  collapsed: boolean;
  onToggleSidebar: () => void;
  onSearch: () => void;
  onLogout: () => void;
}

export default function UserHeader({
  user,
  roles,
  collapsed,
  theme,
  onTheme,
  onToggleSidebar,
  onSearch,
  onLogout,
}: Props) {
  const { pathname } = useLocation();
  const page = findByPath(pathname);
  const current = THEMES.find(({ value }) => value === theme) ?? THEMES[0];
  const name = user?.firstName || user?.userName || "Bạn";

  return (
    <header className="ad-header ux-header">
      {user ? (
        <>
          <IconButton
            label="Mở hoặc thu gọn menu"
            aria-expanded={!collapsed}
            aria-controls="user-menu"
            onClick={onToggleSidebar}
          >
            <BsLayoutSidebar />
          </IconButton>
          <nav className="ad-crumbs" aria-label="Vị trí trang">
            <ol>
              {page && page.key !== "home" && (
                <li>
                  <span className="ux-crumb-group">{menuTitle(page)}</span>
                </li>
              )}
              <li>
                <span aria-current="page">{page?.label ?? "ContentHub"}</span>
              </li>
            </ol>
          </nav>
        </>
      ) : (
        <>
          <Link className="ad-brand ux-brand" to="/">
            <img src="/learning.png" alt="" />
            <span>ContentHub</span>
          </Link>
          <nav className="ux-links" aria-label="Menu chính">
            <NavLink to="/posts">Bài viết</NavLink>
            <NavLink to="/roadmap">Lộ trình</NavLink>
          </nav>
        </>
      )}

      <button
        type="button"
        className="ux-search"
        onClick={onSearch}
        aria-keyshortcuts="Control+K"
      >
        <BsSearch aria-hidden />
        <span>Tìm kiếm</span>
        <kbd>Ctrl K</kbd>
      </button>

      {user && (
        <>
          <div className="ux-wide">
            <HeaderMenu
              label="Tạo mới"
              buttonClass="ad-btn is-primary"
              button={
                <>
                  <BsPlusLg aria-hidden /> Tạo
                </>
              }
            >
              {(close) => <CreateLinks onPick={close} />}
            </HeaderMenu>
          </div>
          <Link
            to="/notifications"
            className="ad-icon-btn ux-wide"
            aria-label="Thông báo"
            title="Thông báo"
          >
            <BsBell aria-hidden />
          </Link>
        </>
      )}

      <HeaderMenu
        label="Đổi nền sáng hoặc tối"
        buttonClass="ad-icon-btn"
        button={current.icon}
      >
        {(close) =>
          THEMES.map(({ value, label, icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={current.value === value}
              onClick={() => {
                onTheme(value);
                close();
              }}
            >
              {icon}
              {label}
              {current.value === value && <BsCheck2 aria-hidden />}
            </button>
          ))
        }
      </HeaderMenu>

      {user ? (
        <HeaderMenu
          label="Tài khoản"
          buttonClass="ad-user-btn"
          button={
            <>
              <Avatar name={name} />
              <span>{name}</span>
              <BsChevronDown aria-hidden />
            </>
          }
        >
          {(close) => (
            <>
              <div className="ad-user-info">
                <strong>{name}</strong>
                {user.email && <span>{user.email}</span>}
              </div>
              <hr />
              <Link to="/profile" onClick={close}>
                <BsPersonCircle aria-hidden /> Tài khoản
              </Link>
              <Link to="/portfolio" onClick={close}>
                <BsPersonVcard aria-hidden /> Hồ sơ nghề nghiệp
              </Link>
              {roles.includes("admin") && (
                <Link to="/admin" onClick={close}>
                  <BsShieldLock aria-hidden /> Trang quản trị
                </Link>
              )}
              <hr />
              <button
                type="button"
                onClick={() => {
                  close();
                  onLogout();
                }}
              >
                <BsBoxArrowRight aria-hidden /> Đăng xuất
              </button>
            </>
          )}
        </HeaderMenu>
      ) : (
        <div className="ux-auth">
          <Link to="/login" className="ad-btn is-ghost">
            Đăng nhập
          </Link>
          <Link to="/register" className="ad-btn is-primary">
            Đăng ký
          </Link>
        </div>
      )}
    </header>
  );
}
