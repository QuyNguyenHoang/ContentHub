import type { PostResponse } from "../../api/content/post.api";
import type { UserDto } from "../../api/system/user.api";
import ErrorState from "../../components/admin/ErrorState";
import SkeletonRows from "../../components/admin/SkeletonRows";
import type { Loaded } from "../../components/common/useLoad";
import {
  PERIODS,
  toBuckets,
  type Period,
  type Recent,
} from "../../features/dashboard/dashboardData";
import ActivityChart from "./ActivityChart";

interface Props {
  period: Period;
  onPeriod: (period: Period) => void;
  posts: Loaded<Recent<PostResponse>>;
  users: Loaded<Recent<UserDto>>;
}

export default function Activity({ period, onPeriod, posts, users }: Props) {
  const charts = [
    { title: "New posts", errorText: "Could not load new posts", ...posts },
    {
      title: "New accounts",
      errorText: "Could not load new accounts",
      ...users,
    },
  ];

  return (
    <section
      className="ad-card"
      aria-busy={charts.some(({ state }) => state === "loading")}
    >
      <div className="ad-card-head ad-activity-head">
        <div>
          <h2>Activity</h2>
          <p>Posts of every status, and accounts that are not blocked.</p>
        </div>
        <div className="ad-segments" role="group" aria-label="Period">
          {PERIODS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={period === value}
              onClick={() => onPeriod(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="ad-card-body ad-charts">
        {charts.map(({ title, errorText, data, state, reload }) =>
          state === "error" ? (
            <ErrorState
              key={title}
              text={errorText}
              onRetry={() => void reload()}
            />
          ) : !data ? (
            <SkeletonRows key={title} count={5} />
          ) : (
            <div key={title}>
              <ActivityChart
                title={title}
                buckets={toBuckets(
                  data.items.map(({ dateCreated }) => dateCreated),
                  period,
                )}
              />
              {!data.complete && (
                <p className="ad-count">
                  Only the newest {data.items.length} are counted.
                </p>
              )}
            </div>
          ),
        )}
      </div>
    </section>
  );
}
