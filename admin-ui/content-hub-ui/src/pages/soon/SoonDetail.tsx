import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BsArrowLeft, BsArrowRight, BsCheck2 } from "react-icons/bs";
import Button from "../../components/admin/Button";
import useRoles from "../../components/hooks/useRoles";
import {
  HUB_GROUPS,
  LEVELS,
  PLACES,
  relatedOf,
  SKILL_MAP,
  type HubItem,
} from "../../config/soon";
import HubBadge from "./HubBadge";
import "./SoonPage.css";

const LIST_TITLE = {
  ready: "Làm được gì",
  partial: "Sắp thêm",
  soon: "Sẽ có gì",
} as const;

const describePlace = (item: HubItem) => {
  if (item.placement === "page") return `Trang riêng tại ${item.route}`;
  if (item.placement === "inline")
    return `Nút trong trang ${PLACES[item.place].label}`;
  return item.placement === "live"
    ? "Đang chạy, không có mục Soon"
    : "Chỉ ở trang lộ trình";
};

interface Props {
  item: HubItem;
  /** Tên trên menu cũ, khi trang cũ dùng chung nội dung của mã này. */
  title?: string;
  /** Nơi quay về khi trang được mở thẳng từ bên ngoài. */
  fallback: string;
  children?: ReactNode;
}

/** Nội dung giới thiệu một chức năng. Mọi trang Soon đều dùng chung phần này. */
export default function SoonDetail({
  item,
  title = item.name,
  fallback,
  children,
}: Props) {
  const navigate = useNavigate();
  const roles = useRoles();
  const related = relatedOf(item, roles).filter(
    ({ route }) => route !== item.open,
  );

  return (
    <section className="ad-card sp-card">
      <div className="sp-head">
        <span className="sp-icon">
          <item.icon aria-hidden />
        </span>
        <div>
          <p className="sp-group">
            {HUB_GROUPS[item.group].name} <HubBadge status={item.status} />
          </p>
          <h1>{title}</h1>
          <p>{item.problem}</p>
        </div>
      </div>

      {item.have && (
        <div className="sp-list">
          <h2>Đang dùng được</h2>
          <p>{item.have}</p>
          {item.open && (
            <Link className="sp-open" to={item.open}>
              Mở phần đang dùng được <BsArrowRight aria-hidden />
            </Link>
          )}
        </div>
      )}

      <div className="sp-list">
        <h2>{LIST_TITLE[item.status]}</h2>
        <ul>
          {item.capabilities.map((text) => (
            <li key={text}>
              <BsCheck2 aria-hidden />
              {text}
            </li>
          ))}
        </ul>
      </div>

      {related.length > 0 && (
        <div className="sp-list">
          <h2>Liên quan, đang dùng được</h2>
          <ul>
            {related.map(({ key, label, route = "/", icon: Icon }) => (
              <li key={key}>
                <Icon aria-hidden />
                <Link to={route}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {roles.includes("admin") && (
        <div className="sp-list">
          <h2>Dành cho quản trị</h2>
          <dl className="sp-facts">
            <dt>Mã</dt>
            <dd>{item.id}</dd>
            <dt>Vị trí</dt>
            <dd>{describePlace(item)}</dd>
            <dt>Mức</dt>
            <dd>
              {item.level}. {LEVELS[item.level].name}: {LEVELS[item.level].hint}
            </dd>
            <dt>Kỹ năng</dt>
            <dd>
              {item.skills.join(", ")}
              <small>
                Thuộc nhóm:{" "}
                {SKILL_MAP.filter(({ key }) => item.tracks.includes(key))
                  .map(({ name }) => name)
                  .join(", ")}
              </small>
            </dd>
            <dt>Đạt khi</dt>
            <dd>{item.doneWhen}</dd>
          </dl>
        </div>
      )}

      <div className="ad-actions sp-actions">
        <Button
          icon={<BsArrowLeft aria-hidden />}
          // Mở thẳng trang này từ bên ngoài thì không có trang trước để quay lại
          onClick={() =>
            window.history.state?.idx > 0 ? navigate(-1) : navigate(fallback)
          }
        >
          Quay lại
        </Button>
        {children}
      </div>
    </section>
  );
}
