import { Link, Navigate, useParams } from "react-router-dom";
import usePageTitle from "../../components/hooks/usePageTitle";
import { getHubItem, HUB_GROUPS } from "../../config/soon";
import SoonDetail from "../soon/SoonDetail";

/** Chi tiết theo mã trong khu quản trị, mở được cho cả 280 mã. */
export default function RoadmapItemPage() {
  const item = getHubItem(useParams().id ?? "");
  usePageTitle(item?.name ?? "Lộ trình");

  if (!item) return <Navigate to="/404" replace />;
  return (
    <div className="ad-page sp-page">
      <SoonDetail key={item.id} item={item} fallback="/admin/roadmap">
        <Link
          className="ad-btn is-primary"
          to={`/admin/hub/${HUB_GROUPS[item.group].slug}`}
        >
          Xem cả nhóm
        </Link>
      </SoonDetail>
    </div>
  );
}
