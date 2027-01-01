import { useCallback, useEffect, useState } from "react";
import { AppContent, AppFooter, AppHeader, AppSidebar } from "./store/index";
import "../admin/admin.css";
import "./store/AdminLayout.css";

const COLLAPSED_KEY = "contenthub-admin-sidebar";
const DESKTOP = "(min-width: 1024px)";

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(COLLAPSED_KEY) === "collapsed",
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const toggleSidebar = () => {
    if (!window.matchMedia(DESKTOP).matches) {
      setDrawerOpen(true);
      return;
    }
    localStorage.setItem(COLLAPSED_KEY, collapsed ? "open" : "collapsed");
    setCollapsed(!collapsed);
  };

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };
    const desktop = window.matchMedia(DESKTOP);
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", closeDrawer);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", closeDrawer);
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <div className={`ad-shell ${collapsed ? "is-collapsed" : ""}`}>
      <a className="ad-skip" href="#admin-main">
        Skip to content
      </a>
      <AppSidebar
        collapsed={collapsed}
        open={drawerOpen}
        onClose={closeDrawer}
      />
      <div className="ad-main" inert={drawerOpen}>
        <AppHeader collapsed={collapsed} onToggleSidebar={toggleSidebar} />
        <AppContent />
        <AppFooter />
      </div>
    </div>
  );
};

export default AdminLayout;
