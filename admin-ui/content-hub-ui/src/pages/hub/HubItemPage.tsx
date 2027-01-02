import { Link, Navigate, useParams } from "react-router-dom";
import useRoles from "../../components/hooks/useRoles";
import usePageTitle from "../../components/hooks/usePageTitle";
import { canSeeItem, findHubItemByRoute, HUB_GROUPS } from "../../config/soon";
import SoonDetail from "../soon/SoonDetail";

/** Một địa chỉ động cho mọi chức năng Soon có trang riêng ở khu người dùng. */
export default function HubItemPage() {
  const { group, slug } = useParams();
  const roles = useRoles();
  const item = findHubItemByRoute(`/hub/${group}/${slug}`);
  usePageTitle(item?.name ?? "Chức năng");

  if (!item || !canSeeItem(item, roles)) return <Navigate to="/404" replace />;
  const back = `/hub/${HUB_GROUPS[item.group].slug}`;
  return (
    <div className="ux-page sp-page">
      <SoonDetail key={item.id} item={item} fallback={back}>
        <Link className="ad-btn is-primary" to={back}>
          Xem cả nhóm
        </Link>
      </SoonDetail>
    </div>
  );
}
