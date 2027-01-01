import { useSelector } from "react-redux";
import type { RootState } from "../../components/layouts/store/store";
import { Navigate, Outlet, useLocation } from "react-router-dom";

export default function UserGuard() {
  const { accessToken, user, isAuthLoading } = useSelector(
    (state: RootState) => state.auth,
  );
  const { pathname, search } = useLocation();
  if (isAuthLoading) return null;
  // Nhớ trang đang định vào để mở lại sau khi đăng nhập
  if (!accessToken && !navigator.onLine)
    return <Navigate to="/offline" replace />;
  if (!accessToken)
    return <Navigate to="/login" replace state={{ from: pathname + search }} />;
  const roles = user?.roles?.split(";") || [];
  if (!roles.includes("user") && !roles.includes("admin")) {
    return <Navigate to="/404" replace />;
  }

  return <Outlet />;
}
