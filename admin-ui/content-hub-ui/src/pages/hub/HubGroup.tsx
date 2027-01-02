import { Link, Navigate, useParams } from "react-router-dom";
import { BsArrowRight } from "react-icons/bs";
import PageHeader from "../../components/admin/PageHeader";
import useRoles from "../../components/hooks/useRoles";
import usePageTitle from "../../components/hooks/usePageTitle";
import {
  canSeeItem,
  findHubGroup,
  HUB_GROUPS,
  PLACES,
  type GroupCode,
  type HubItem,
} from "../../config/soon";
import HubBadge from "../soon/HubBadge";
import { splitGroup } from "./splitGroup";
import "./Hub.css";

function ItemCard({ item, admin }: { item: HubItem; admin: boolean }) {
  const { id, icon: Icon, name, status, have, problem, open } = item;
  const detail = admin
    ? `/admin/roadmap/${id}`
    : item.placement === "page"
      ? item.route
      : null;

  return (
    <li className="ad-card hb-item">
      <div className="hb-item-head">
        <Icon aria-hidden />
        <h3>{name}</h3>
        <HubBadge status={status} />
      </div>
      <p>{have ?? problem}</p>
      {!admin && item.placement === "inline" && (
        <details>
          <summary>{status === "soon" ? "Sẽ có gì" : "Sắp thêm"}</summary>
          <ul>
            {item.capabilities.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </details>
      )}
      <div className="hb-links">
        {open && (
          <Link to={open}>
            Mở <span className="ad-sr">{name}</span>
            <BsArrowRight aria-hidden />
          </Link>
        )}
        {detail && (
          <Link to={detail}>
            {status === "partial" && !admin ? "Xem phần sắp thêm" : "Chi tiết"}
            <span className="ad-sr"> {name}</span>
          </Link>
        )}
        {!open && !admin && item.placement === "inline" && (
          <Link to={PLACES[item.place].route}>
            Sẽ nằm ở: {PLACES[item.place].label}
          </Link>
        )}
      </div>
    </li>
  );
}

function GroupView({ code, admin }: { code: GroupCode; admin: boolean }) {
  const roles = useRoles();
  const { name } = HUB_GROUPS[code];
  const { live, soon } = splitGroup(
    code,
    (item) => admin || canSeeItem(item, roles),
    admin,
  );
  usePageTitle(name);

  if (live.length + soon.length === 0) return <Navigate to="/404" replace />;

  const sections = [
    { title: "Đang dùng được", items: live },
    { title: "Sắp có", items: soon },
  ].filter(({ items }) => items.length > 0);

  return (
    <div className={admin ? "ad-page" : "ux-page ad-page"}>
      <PageHeader title={name}>
        <Link
          className="ad-btn"
          to={admin ? `/admin/roadmap?group=${code}` : "/hub"}
        >
          {admin ? "Lọc trong lộ trình" : "Mọi nhóm"}
        </Link>
        {!admin && roles.includes("admin") && (
          <Link className="ad-btn" to={`/admin/hub/${HUB_GROUPS[code].slug}`}>
            Xem ở khu quản trị
          </Link>
        )}
      </PageHeader>
      {sections.map(({ title, items }) => (
        <section key={title} className="hb-zone">
          <h2>{title}</h2>
          <ul className="hb-grid">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} admin={admin} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Trang tổng quan của một nhóm, dùng chung cho khu người dùng và khu quản trị. */
export default function HubGroup({ admin = false }: { admin?: boolean }) {
  const code = findHubGroup(useParams().group ?? "");
  return code ? (
    <GroupView key={code} code={code} admin={admin} />
  ) : (
    <Navigate to="/404" replace />
  );
}
