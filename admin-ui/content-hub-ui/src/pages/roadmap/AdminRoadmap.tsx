import { Link, useSearchParams } from "react-router-dom";
import { BsSearch } from "react-icons/bs";
import Button from "../../components/admin/Button";
import PageHeader from "../../components/admin/PageHeader";
import usePageTitle from "../../components/hooks/usePageTitle";
import EmptyState from "../../components/ui/EmptyState";
import FilterTabs from "../../components/ui/FilterTabs";
import {
  filterHub,
  HUB_GROUPS,
  HUB_ITEMS,
  LEVELS,
  SKILL_MAP,
  type GroupCode,
  type HubFilter,
  type HubStatus,
  type Level,
} from "../../config/soon";
import HubBadge from "../soon/HubBadge";
import MergedList from "./MergedList";
import SkillMap from "./SkillMap";
import "./Roadmap.css";
import "./AdminRoadmap.css";

const VIEWS = [
  { value: "list", label: "Danh sách" },
  { value: "skills", label: "Bản đồ kỹ năng" },
  { value: "merged", label: "Mục cũ đã gộp" },
] as const;

type View = (typeof VIEWS)[number]["value"];

const STATUSES: { value: HubStatus; label: string }[] = [
  { value: "ready", label: "Đang dùng được" },
  { value: "partial", label: "Có một phần" },
  { value: "soon", label: "Soon" },
];

const GROUP_CODES = Object.keys(HUB_GROUPS) as GroupCode[];
const LEVEL_KEYS = Object.keys(LEVELS).map(Number) as Level[];

/** Giá trị lạ trên địa chỉ thì coi như không lọc. */
const pick = <T extends string | number>(options: T[], value: string | null) =>
  options.find((option) => String(option) === value) ?? "all";

const readFilter = (params: URLSearchParams): HubFilter => ({
  group: pick(GROUP_CODES, params.get("group")),
  status: pick(
    STATUSES.map(({ value }) => value),
    params.get("status"),
  ),
  skill: pick(
    SKILL_MAP.map(({ key }) => key),
    params.get("skill"),
  ),
  level: pick(LEVEL_KEYS, params.get("level")),
  query: params.get("q") ?? "",
});

export default function AdminRoadmap() {
  const [params, setParams] = useSearchParams();
  const filter = readFilter(params);
  const view: View =
    VIEWS.find(({ value }) => value === params.get("view"))?.value ?? "list";
  usePageTitle("Lộ trình quản trị");

  const change = (name: string, value: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value && value !== "all" && value !== "list") next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true },
    );

  const anyStatus = filterHub(HUB_ITEMS, { ...filter, status: "all" });
  const shown = anyStatus.filter(
    ({ status }) => filter.status === "all" || status === filter.status,
  );

  return (
    <div className="ad-page">
      <PageHeader
        title="Lộ trình quản trị"
        description={`${HUB_ITEMS.length} chức năng của Content Hub, theo nhóm, mức và kỹ năng.`}
      />
      <FilterTabs<View>
        label="Cách xem"
        options={[...VIEWS]}
        value={view}
        onChange={(value) => change("view", value)}
      />

      {view === "skills" && <SkillMap />}
      {view === "merged" && <MergedList />}
      {view === "list" && (
        <>
          <div className="rm-filters">
            <FilterTabs<HubStatus | "all">
              label="Lọc theo trạng thái"
              value={filter.status}
              onChange={(value) => change("status", value)}
              options={[
                { value: "all", label: "Tất cả", count: anyStatus.length },
                ...STATUSES.map((option) => ({
                  ...option,
                  count: anyStatus.filter(
                    ({ status }) => status === option.value,
                  ).length,
                })),
              ]}
            />
            <div className="ar-filters">
              <label className="ad-search">
                <span className="ad-sr">Tìm chức năng theo tên hoặc mã</span>
                <BsSearch aria-hidden />
                <input
                  type="search"
                  className="ad-input"
                  placeholder="Tìm theo tên hoặc mã"
                  value={filter.query}
                  onChange={(event) => change("q", event.target.value)}
                />
              </label>
              <select
                className="ad-input"
                aria-label="Nhóm"
                value={filter.group}
                onChange={(event) => change("group", event.target.value)}
              >
                <option value="all">Mọi nhóm</option>
                {GROUP_CODES.map((code) => (
                  <option key={code} value={code}>
                    {code}. {HUB_GROUPS[code].name}
                  </option>
                ))}
              </select>
              <select
                className="ad-input"
                aria-label="Kỹ năng"
                value={filter.skill}
                onChange={(event) => change("skill", event.target.value)}
              >
                <option value="all">Mọi kỹ năng</option>
                {SKILL_MAP.map(({ key, name }) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>
              <select
                className="ad-input"
                aria-label="Mức"
                value={filter.level}
                onChange={(event) => change("level", event.target.value)}
              >
                <option value="all">Mọi mức</option>
                {LEVEL_KEYS.map((level) => (
                  <option key={level} value={level}>
                    Mức {level}: {LEVELS[level].name}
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

          {GROUP_CODES.map((code) => {
            const items = shown.filter(({ group }) => group === code);
            if (items.length === 0) return null;
            return (
              <section key={code} className="ar-group">
                <h2>
                  <Link to={`/admin/hub/${HUB_GROUPS[code].slug}`}>
                    {code}. {HUB_GROUPS[code].name}
                  </Link>
                  <small>{items.length} chức năng</small>
                </h2>
                <ul className="ad-card">
                  {items.map(({ id, name, problem, level, status }) => (
                    <li key={id}>
                      <code>{id}</code>
                      <div>
                        <Link className="ad-link" to={`/admin/roadmap/${id}`}>
                          {name}
                        </Link>
                        <p>{problem}</p>
                      </div>
                      <span className="ar-marks">
                        <small>Mức {level}</small>
                        <HubBadge status={status} />
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
