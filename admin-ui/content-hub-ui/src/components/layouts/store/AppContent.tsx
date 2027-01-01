import { memo } from "react";
import { Outlet } from "react-router-dom";

const AppContent = () => (
  <main id="admin-main" className="ad-content" tabIndex={-1}>
    <Outlet />
  </main>
);

export default memo(AppContent);
