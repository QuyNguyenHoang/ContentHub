import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { BsArrowClockwise, BsDownload, BsPencilSquare } from "react-icons/bs";
import analyticApi, { TimeRange } from "../../api/content/analytic.api";
import { postApi } from "../../api/content/post.api";
import Button from "../../components/admin/Button";
import PageHeader from "../../components/admin/PageHeader";
import useLoad from "../../components/common/useLoad";
import Activity from "../../pages/dashboard/Activity";
import Dashboard from "../../pages/dashboard/Dashboard";
import HeaderKpiCard from "../../pages/dashboard/HeaderKpiCard";
import TopUser from "../../pages/dashboard/TopUser";
import {
  downloadPosts,
  loadLibrary,
  loadNewestUsers,
  loadPendingPosts,
  loadRecentPosts,
  loadRecentUsers,
  loadStatusCounts,
  type Period,
} from "./dashboardData";
import SoonShelf from "../../components/ui/SoonShelf";
import "../../pages/dashboard/Dashboard.css";

const loadTopUsers = async () => (await analyticApi.getTopUserByPost()).data;
const loadViewedPosts = async () => (await postApi.getPostByViewCount()).data;

export default function DashboardComponent() {
  const [postRange, setPostRange] = useState<TimeRange>(TimeRange.All);
  const [userRange, setUserRange] = useState<TimeRange>(TimeRange.All);
  const [period, setPeriod] = useState<Period>("30d");

  const totalPosts = useLoad(
    useCallback(
      async () => (await analyticApi.getTotalPosts(postRange)).data,
      [postRange],
    ),
  );
  const totalUsers = useLoad(
    useCallback(
      async () => (await analyticApi.getTotalUsers(userRange)).data,
      [userRange],
    ),
  );
  const recentPosts = useLoad(
    useCallback(() => loadRecentPosts(period), [period]),
  );
  const recentUsers = useLoad(
    useCallback(() => loadRecentUsers(period), [period]),
  );
  const statusCounts = useLoad(loadStatusCounts);
  const pendingPosts = useLoad(loadPendingPosts);
  const viewedPosts = useLoad(loadViewedPosts);
  const newestUsers = useLoad(loadNewestUsers);
  const topUsers = useLoad(loadTopUsers);
  const library = useLoad(loadLibrary);

  const all = [
    totalPosts,
    totalUsers,
    recentPosts,
    recentUsers,
    statusCounts,
    pendingPosts,
    viewedPosts,
    newestUsers,
    topUsers,
    library,
  ];
  const reload = (sources: { reload: () => Promise<void> }[]) =>
    sources.forEach((source) => void source.reload());

  return (
    <div className="ad-page">
      <PageHeader
        title="Dashboard"
        description="Posts, accounts and the work waiting for you."
      >
        <Button
          icon={<BsArrowClockwise aria-hidden />}
          loading={all.some(({ state }) => state === "loading")}
          onClick={() => reload(all)}
        >
          Refresh
        </Button>
        <Button
          icon={<BsDownload aria-hidden />}
          disabled={!recentPosts.data?.items.length}
          title="Download the posts of the period chosen in Activity"
          onClick={() =>
            recentPosts.data && downloadPosts(recentPosts.data.items, period)
          }
        >
          Export CSV
        </Button>
        <Link className="ad-btn is-primary" to="/new">
          <BsPencilSquare aria-hidden /> New post
        </Link>
      </PageHeader>

      <HeaderKpiCard
        posts={totalPosts}
        postRange={postRange}
        onPostRange={setPostRange}
        users={totalUsers}
        userRange={userRange}
        onUserRange={setUserRange}
        statusCounts={statusCounts}
      />
      <Activity
        period={period}
        onPeriod={setPeriod}
        posts={recentPosts}
        users={recentUsers}
      />
      <Dashboard
        period={period}
        statusCounts={statusCounts}
        pendingPosts={pendingPosts}
        viewedPosts={viewedPosts}
        recentPosts={recentPosts}
        newestUsers={newestUsers}
        library={library}
        onReviewed={() =>
          reload([
            totalPosts,
            statusCounts,
            pendingPosts,
            recentPosts,
            viewedPosts,
          ])
        }
      />
      <TopUser
        topUser={topUsers.data ?? []}
        state={topUsers.state}
        onRetry={() => void topUsers.reload()}
      />
      <SoonShelf place="dashboard" />
    </div>
  );
}
