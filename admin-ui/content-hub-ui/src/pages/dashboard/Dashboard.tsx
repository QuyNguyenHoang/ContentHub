import { BsChatDots, BsEye } from "react-icons/bs";
import { Link } from "react-router-dom";
import type { PostResponse } from "../../api/content/post.api";
import type { UserDto } from "../../api/system/user.api";
import Avatar from "../../components/admin/Avatar";
import BarList from "../../components/admin/BarList";
import { formatDate } from "../../components/admin/format";
import NotFound from "../../components/common/NotFound";
import type { Loaded } from "../../components/common/useLoad";
import { postUrl } from "../../features/content/postUrl";
import {
  mostDiscussed,
  PERIODS,
  popularTags,
  type Period,
  type Recent,
} from "../../features/dashboard/dashboardData";
import Panel from "./Panel";
import PostRanking from "./PostRanking";
import ReviewQueue from "./ReviewQueue";

export interface StatusCount {
  status: string;
  count: number;
}

interface LibraryItem {
  name: string;
  to: string;
  count: number | null;
}

interface Props {
  period: Period;
  statusCounts: Loaded<StatusCount[]>;
  pendingPosts: Loaded<PostResponse[]>;
  viewedPosts: Loaded<PostResponse[]>;
  recentPosts: Loaded<Recent<PostResponse>>;
  newestUsers: Loaded<UserDto[]>;
  library: Loaded<LibraryItem[]>;
  onReviewed: () => void;
}

const SHOWN_POSTS = 5;

export default function Dashboard({
  period,
  statusCounts,
  pendingPosts,
  viewedPosts,
  recentPosts,
  newestUsers,
  library,
  onReviewed,
}: Props) {
  const inPeriod = `Posts written in the last ${PERIODS.find(({ value }) => value === period)?.label}.`;

  return (
    <div className="ad-grid-2">
      <ReviewQueue posts={pendingPosts} onReviewed={onReviewed} />

      <Panel
        title="Posts by status"
        description="Share of all posts, recycle bin not counted."
        source={statusCounts}
        errorText="Could not load posts by status"
      >
        {(items) =>
          items.every(({ count }) => count === 0) ? (
            <NotFound
              text="No posts yet"
              hint="Numbers appear here after the first post is written."
            />
          ) : (
            <BarList
              label="Posts by status"
              share
              items={items.map(({ status, count }) => ({
                key: status,
                label: status,
                value: count,
                to: `/admin/posts?status=${status}`,
              }))}
            />
          )
        }
      </Panel>

      <Panel
        title="Most viewed posts"
        description="Published posts, all time."
        source={viewedPosts}
        errorText="Could not load the most viewed posts"
      >
        {(posts) =>
          posts.length === 0 ? (
            <NotFound
              text="No published posts yet"
              hint="Posts show up here once they are published and read."
            />
          ) : (
            <PostRanking
              posts={posts.slice(0, SHOWN_POSTS)}
              icon={<BsEye aria-hidden />}
              unit="Views"
              valueOf={(post) => post.viewCount}
              urlOf={postUrl}
            />
          )
        }
      </Panel>

      <Panel
        title="Most discussed posts"
        description={inPeriod}
        source={recentPosts}
        errorText="Could not load the most discussed posts"
      >
        {({ items }) => {
          const posts = mostDiscussed(items);
          return posts.length === 0 ? (
            <NotFound
              text="No comments in this period"
              hint="Choose a longer period above."
            />
          ) : (
            <PostRanking
              posts={posts}
              icon={<BsChatDots aria-hidden />}
              unit="Comments"
              valueOf={(post) => post.commentCount}
              urlOf={(post) => `/admin/comments?post=${post.id}`}
            />
          );
        }}
      </Panel>

      <Panel
        title="Popular tags"
        description={inPeriod}
        source={recentPosts}
        errorText="Could not load popular tags"
        link={
          <Link className="ad-more" to="/admin/tags">
            Manage tags
          </Link>
        }
      >
        {({ items }) => {
          const tags = popularTags(items);
          return tags.length === 0 ? (
            <NotFound
              text="No tags in this period"
              hint="Choose a longer period above."
            />
          ) : (
            <BarList label="Popular tags" items={tags} />
          );
        }}
      </Panel>

      <Panel
        title="Newest accounts"
        description="The last five people who joined."
        source={newestUsers}
        errorText="Could not load the newest accounts"
        link={
          <Link className="ad-more" to="/admin/users">
            Manage users
          </Link>
        }
      >
        {(users) =>
          users.length === 0 ? (
            <NotFound text="No accounts yet" />
          ) : (
            <ul className="ad-ranked">
              {users.map((user) => (
                <li key={user.id}>
                  <div className="ad-person">
                    <Avatar
                      name={user.fullName?.trim() || user.userName}
                      src={user.avatar}
                    />
                    <div>
                      {user.fullName?.trim() || user.userName}
                      <small>{user.email}</small>
                    </div>
                  </div>
                  <span className="ad-views">
                    {formatDate(user.dateCreated)}
                  </span>
                </li>
              ))}
            </ul>
          )
        }
      </Panel>

      <div className="ad-span">
        <Panel
          title="Library"
          description="Everything else you manage. Select one to open it."
          source={library}
          errorText="Could not load these numbers"
        >
          {(items) => (
            <ul className="ad-library">
              {items.map(({ name, to, count }) => (
                <li key={name}>
                  <Link to={to}>
                    <strong>{count?.toLocaleString("vi-VN") ?? "–"}</strong>
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
