import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { BsArrowRight, BsSearch } from "react-icons/bs";
import Badge from "../../components/admin/Badge";
import Button from "../../components/admin/Button";
import PageHeader from "../../components/admin/PageHeader";
import type { RootState } from "../../components/layouts/store/store";
import EmptyState from "../../components/ui/EmptyState";
import FilterTabs from "../../components/ui/FilterTabs";
import SoonBadge from "../../components/ui/SoonBadge";
import {
  canSeeSoon,
  canUse,
  FEATURES,
  filterFeatures,
  GROUPS,
  readRoles,
  type FeatureStatus,
  type GroupKey,
} from "../../config/features";
import "./Roadmap.css";

type Status = FeatureStatus | "all";

const GROUP_KEYS = Object.keys(GROUPS) as GroupKey[];

const readGroup = (value: string | null): GroupKey | "all" =>
  GROUP_KEYS.find((key) => key === value) ?? "all";

const readStatus = (value: string | null): Status =>
  value === "ready" || value === "soon" ? value : "all";

export default function Roadmap() {
  const user = useSelector((state: RootState) => state.auth.user);
  const roles = readRoles(user?.roles);
  const [params, setParams] = useSearchParams();
  const group = readGroup(params.get("group"));
  const status = readStatus(params.get("status"));
  const query = params.get("q") ?? "";

  // Người thường không cần biết các mục của khu quản trị, khách không thấy Soon
  const showSoon = canSeeSoon(roles);
  const visible = FEATURES.filter(
    (feature) =>
      (feature.group !== "admin" || canUse(feature, roles)) &&
      (feature.status === "ready" || showSoon),
  );
  const inGroup = filterFeatures(visible, { group, status: "all", query });
  const shown = filterFeatures(inGroup, {
    group: "all",
    status,
    query: "",
  });
  const count = (value: FeatureStatus) =>
    inGroup.filter((feature) => feature.status === value).length;
  const groups = GROUP_KEYS.filter((key) =>
    visible.some((feature) => feature.group === key),
  );

  const change = (name: string, value: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value && value !== "all") next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true },
    );

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title="Lộ trình"
        description={
          showSoon
            ? "Chức năng nào đã dùng được và chức năng nào sắp có trên ContentHub."
            : "Những gì bạn làm được trên ContentHub."
        }
      >
        {user && (
          <Link className="ad-btn" to="/hub">
            Xem theo nhóm
          </Link>
        )}
      </PageHeader>

      <div className="rm-filters">
        <FilterTabs<Status>
          label="Lọc theo trạng thái"
          value={status}
          onChange={(value) => change("status", value)}
          options={[
            { value: "all", label: "Tất cả", count: inGroup.length },
            { value: "ready", label: "Đã có", count: count("ready") },
            ...(showSoon
              ? [
                  {
                    value: "soon" as const,
                    label: "Sắp có",
                    count: count("soon"),
                  },
                ]
              : []),
          ]}
        />
        <div className="rm-search">
          <label className="ad-search">
            <span className="ad-sr">Tìm chức năng</span>
            <BsSearch aria-hidden />
            <input
              type="search"
              className="ad-input"
              placeholder="Tìm chức năng"
              value={query}
              onChange={(event) => change("q", event.target.value)}
            />
          </label>
          <select
            className="ad-input"
            aria-label="Nhóm chức năng"
            value={group}
            onChange={(event) => change("group", event.target.value)}
          >
            <option value="all">Mọi nhóm</option>
            {groups.map((key) => (
              <option key={key} value={key}>
                {GROUPS[key]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="ad-sr" role="status">
        Có {shown.length} chức năng
      </p>

      {shown.length === 0 && (
        <section className="ad-card">
          <EmptyState
            title="Không có chức năng nào khớp"
            hint="Thử từ khóa khác hoặc bỏ bớt điều kiện lọc."
          >
            <Button onClick={() => setParams({}, { replace: true })}>
              Xóa bộ lọc
            </Button>
          </EmptyState>
        </section>
      )}

      {groups.map((key) => {
        const items = shown.filter((feature) => feature.group === key);
        if (items.length === 0) return null;
        return (
          <section key={key} className="rm-group">
            <h2>{GROUPS[key]}</h2>
            <ul className="ad-card">
              {items.map(
                ({
                  key: id,
                  icon: Icon,
                  label,
                  description,
                  status,
                  route,
                }) => (
                  <li key={id}>
                    <Icon aria-hidden />
                    <div>
                      <strong>{label}</strong>
                      <p>{description}</p>
                    </div>
                    {status === "ready" ? (
                      <Badge tone="success">Đã có</Badge>
                    ) : (
                      <SoonBadge />
                    )}
                    {route && (
                      <Link
                        to={route}
                        className="ad-icon-btn"
                        aria-label={`Mở ${label}`}
                        title={`Mở ${label}`}
                      >
                        <BsArrowRight aria-hidden />
                      </Link>
                    )}
                  </li>
                ),
              )}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
