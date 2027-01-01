import type { ReactNode } from "react";
import {
  BsArrowDown,
  BsArrowUp,
  BsFileEarmarkCheck,
  BsFiles,
  BsHourglassSplit,
  BsPeople,
} from "react-icons/bs";
import { Link } from "react-router-dom";
import {
  TimeRange,
  type TotalPostResponse,
  type TotalUserResponse,
} from "../../api/content/analytic.api";
import Badge from "../../components/admin/Badge";
import { POST_STATUS } from "../../features/content/postStatus";
import type { Loaded, LoadState } from "../../components/common/useLoad";
import type { StatusCount } from "./Dashboard";

interface Props {
  posts: Loaded<TotalPostResponse>;
  postRange: TimeRange;
  onPostRange: (range: TimeRange) => void;
  users: Loaded<TotalUserResponse>;
  userRange: TimeRange;
  onUserRange: (range: TimeRange) => void;
  statusCounts: Loaded<StatusCount[]>;
}

const TIME_OPTIONS = [
  { label: "All time", value: TimeRange.All },
  { label: "Today", value: TimeRange.Today },
  { label: "Last 7 days", value: TimeRange.Last7Days },
  { label: "Last 30 days", value: TimeRange.Last30Days },
  { label: "Last 90 days", value: TimeRange.Last90Days },
  { label: "This month", value: TimeRange.ThisMonth },
  { label: "Last month", value: TimeRange.LastMonth },
  { label: "This year", value: TimeRange.ThisYear },
  { label: "Last year", value: TimeRange.LastYear },
] as const;

interface StatCardProps {
  icon: ReactNode;
  title: string;
  /** null khi chưa tải xong lần nào. */
  value: number | null;
  state: LoadState;
  onRetry: () => Promise<void>;
  note: ReactNode;
  control?: ReactNode;
}

function StatCard({
  icon,
  title,
  value,
  state,
  onRetry,
  note,
  control,
}: StatCardProps) {
  return (
    <section className="ad-card ad-stat" aria-busy={state === "loading"}>
      <div className="ad-stat-head">
        {icon}
        <h2 style={{ font: "inherit" }}>{title}</h2>
      </div>
      <div className="ad-stat-value">
        {state === "error" ? (
          "–"
        ) : value === null ? (
          <span className="ad-skeleton" />
        ) : (
          value.toLocaleString("vi-VN")
        )}
        {control}
      </div>
      <div className="ad-stat-note">
        {state === "error" ? (
          <>
            Could not load.
            <button
              type="button"
              className="ad-link"
              onClick={() => void onRetry()}
            >
              Try again
            </button>
          </>
        ) : (
          value !== null && note
        )}
      </div>
    </section>
  );
}

const rangeSelect = (
  label: string,
  value: TimeRange,
  onChange: (range: TimeRange) => void,
) => (
  <select
    className="ad-input"
    aria-label={label}
    value={value}
    onChange={(event) => onChange(event.target.value as TimeRange)}
  >
    {TIME_OPTIONS.map((option) => (
      <option key={option.value} value={option.value}>
        {option.label}
      </option>
    ))}
  </select>
);

/** "All time" không có kỳ trước để so sánh nên không hiện phần trăm. */
const trend = (
  range: TimeRange,
  growth: number,
  previous: number,
  fallback: string,
) => {
  if (range === TimeRange.All) return fallback;
  // Chia cho 0: máy chủ trả 100%, nói thẳng là kỳ trước không có gì thì đúng hơn
  if (previous === 0) return "None in the previous period";
  return (
    <>
      <Badge tone={growth > 0 ? "success" : growth < 0 ? "danger" : undefined}>
        {growth > 0 && <BsArrowUp aria-hidden />}
        {growth < 0 && <BsArrowDown aria-hidden />}
        {growth > 0 && "+"}
        {growth}%
      </Badge>
      from {previous.toLocaleString("vi-VN")} in the previous period
    </>
  );
};

export default function HeaderKpiCard({
  posts,
  postRange,
  onPostRange,
  users,
  userRange,
  onUserRange,
  statusCounts,
}: Props) {
  const counts = statusCounts.data;
  const pending = counts
    ? (counts.find(({ status }) => status === POST_STATUS.PENDING)?.count ?? 0)
    : null;
  const allPosts = counts
    ? counts.reduce((sum, { count }) => sum + count, 0)
    : null;

  return (
    <div className="ad-kpis">
      <StatCard
        icon={<BsFileEarmarkCheck aria-hidden />}
        title="Published posts"
        value={posts.data?.totalPost ?? null}
        state={posts.state}
        onRetry={posts.reload}
        control={rangeSelect(
          "Time range for published posts",
          postRange,
          onPostRange,
        )}
        note={
          posts.data &&
          trend(
            postRange,
            posts.data.growth,
            posts.data.previousTotalPost,
            "Since the site opened",
          )
        }
      />
      <StatCard
        icon={<BsPeople aria-hidden />}
        title="Active accounts"
        value={users.data?.totalUser ?? null}
        state={users.state}
        onRetry={users.reload}
        control={rangeSelect(
          "Time range for active accounts",
          userRange,
          onUserRange,
        )}
        note={
          users.data &&
          trend(
            userRange,
            users.data.growth,
            users.data.previousTotalUser,
            "Blocked accounts not counted",
          )
        }
      />
      <StatCard
        icon={<BsHourglassSplit aria-hidden />}
        title="Waiting for review"
        value={pending}
        state={statusCounts.state}
        onRetry={statusCounts.reload}
        note={
          pending ? (
            <Link className="ad-more" to="/admin/posts?status=Pending">
              Open posts
            </Link>
          ) : (
            "Nothing to review"
          )
        }
      />
      <StatCard
        icon={<BsFiles aria-hidden />}
        title="All posts"
        value={allPosts}
        state={statusCounts.state}
        onRetry={statusCounts.reload}
        note="Every status, recycle bin not counted"
      />
    </div>
  );
}
