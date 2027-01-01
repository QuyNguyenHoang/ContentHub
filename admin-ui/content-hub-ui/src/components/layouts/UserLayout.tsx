import { Suspense, useCallback, useEffect, useState } from "react";
import { useColorModes } from "@coreui/react";
import { useSelector } from "react-redux";
import { Link, Outlet, useLocation } from "react-router-dom";
import { findByPath, readRoles } from "../../config/features";
import { useLocalStore } from "../../services/localStore";
import {
  pushRecent,
  recentStore,
  sidebarStore,
} from "../../services/shellStore";
import useToast from "../common/useToast";
import PageLoading from "../ui/PageLoading";
import type { RootState } from "./store/store";
import useThemeSchedule from "../../features/appearance/useThemeSchedule";
import Modal from "../admin/Modal";
import useOnline from "../hooks/useOnline";
import ShortcutList from "./user/ShortcutList";
import CommandPalette from "./user/CommandPalette";
import MobileNav from "./user/MobileNav";
import useLogout from "./user/useLogout";
import UserFooter from "./user/UserFooter";
import UserHeader from "./user/UserHeader";
import UserSidebar from "./user/UserSidebar";
import "../admin/admin.css";
import "./store/AdminLayout.css";
import "./user/UserLayout.css";

const DESKTOP = "(min-width: 1024px)";

/** Đặt trước nội dung trang, nên trang nào tự đặt tiêu đề riêng vẫn được giữ. */
function PageTracker() {
  const { pathname } = useLocation();
  const page = findByPath(pathname);
  const key = page?.key;
  const label = page?.label;

  useEffect(() => {
    document.title = label ? `${label} | ContentHub` : "ContentHub";
    if (key) recentStore.set((list) => pushRecent(list, key));
  }, [key, label]);

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function UserLayout() {
  const user = useSelector((state: RootState) => state.auth.user);
  const roles = readRoles(user?.roles);
  const collapsed = useLocalStore(sidebarStore);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const closeSearch = useCallback(() => setSearching(false), []);
  const signOut = useLogout();
  const { notify, toast } = useToast();
  const { colorMode, setColorMode } = useColorModes(
    "coreui-free-react-admin-template-theme",
  );

  const theme = colorMode ?? "light";
  const changeTheme = useThemeSchedule(colorMode, setColorMode);
  const online = useOnline();
  const [showKeys, setShowKeys] = useState(false);

  const toggleSidebar = () => {
    if (window.matchMedia(DESKTOP).matches)
      sidebarStore.set((current) => !current);
    else setDrawerOpen(true);
  };

  const logout = async () => {
    if (!(await signOut()))
      notify("Chưa đăng xuất được. Kiểm tra kết nối rồi thử lại.", "danger");
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k" &&
        !event.shiftKey &&
        !event.altKey
      ) {
        event.preventDefault();
        setSearching((current) => !current);
      } else if (
        event.key === "?" &&
        !(event.target as HTMLElement).closest(
          "input, textarea, select, [contenteditable=true]",
        ) &&
        !document.querySelector(".ad-overlay")
      ) {
        event.preventDefault();
        setShowKeys(true);
      } else if (event.key === "Escape") closeDrawer();
    };
    const desktop = window.matchMedia(DESKTOP);
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", closeDrawer);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", closeDrawer);
    };
  }, [closeDrawer]);

  return (
    <div
      className={`ad-shell ux-shell ${collapsed ? "is-collapsed" : ""} ${user ? "" : "is-guest"}`}
    >
      <a className="ad-skip" href="#user-main">
        Tới nội dung chính
      </a>
      {user && (
        <UserSidebar
          roles={roles}
          collapsed={collapsed && !drawerOpen}
          open={drawerOpen}
          onClose={closeDrawer}
        />
      )}
      <div className="ad-main" inert={drawerOpen}>
        <UserHeader
          user={user}
          roles={roles}
          collapsed={collapsed}
          theme={theme}
          onTheme={changeTheme}
          onToggleSidebar={toggleSidebar}
          onSearch={() => setSearching(true)}
          onLogout={() => void logout()}
        />
        {!online && (
          <p className="ux-offline" role="status">
            Bạn đang mất mạng. <Link to="/offline">Đọc các bài đã mở</Link>
          </p>
        )}
        <PageTracker />
        <main id="user-main" className="ux-main" tabIndex={-1}>
          <Suspense fallback={<PageLoading />}>
            <Outlet context={{ theme, onTheme: changeTheme }} />
          </Suspense>
        </main>
        <UserFooter />
        {user && <MobileNav onMenu={() => setDrawerOpen(true)} />}
      </div>
      {searching && (
        <CommandPalette
          roles={roles}
          theme={theme}
          onTheme={changeTheme}
          onToggleSidebar={toggleSidebar}
          onShortcuts={() => setShowKeys(true)}
          onLogout={() => void logout()}
          onClose={closeSearch}
        />
      )}
      {showKeys && (
        <Modal
          title="Phím tắt"
          size="lg"
          closeOnBackdrop
          onClose={() => setShowKeys(false)}
        >
          <ShortcutList />
        </Modal>
      )}
      {toast}
    </div>
  );
}
