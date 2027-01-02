import { useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import type { RootState } from "../../components/layouts/store/store";
import { canSeeSoon, readRoles, type Feature } from "../../config/features";
import { getHubItem, HUB_GROUPS } from "../../config/soon";
import SoonDetail from "./SoonDetail";

/** Trang Soon có địa chỉ riêng từ trước. Nội dung lấy theo mã đã gộp vào. */
export default function SoonPage({ feature }: { feature: Feature }) {
  const { user, isAuthLoading } = useSelector((state: RootState) => state.auth);
  const item = getHubItem(feature.codes?.[0] ?? "");

  if (isAuthLoading) return null;
  if (!item) return <Navigate to="/404" replace />;
  if (!canSeeSoon(readRoles(user?.roles)))
    return (
      <Navigate to={feature.group === "auth" ? "/login" : "/home"} replace />
    );

  return (
    <div className="ux-page sp-page">
      <SoonDetail item={item} title={feature.label} fallback="/home">
        <Link
          className="ad-btn is-primary"
          to={user ? `/hub/${HUB_GROUPS[item.group].slug}` : "/roadmap"}
        >
          {user ? "Xem cả nhóm" : "Xem lộ trình"}
        </Link>
      </SoonDetail>
    </div>
  );
}
