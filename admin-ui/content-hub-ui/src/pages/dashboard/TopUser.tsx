import type { UserDto } from "../../api/system/user.api";
import Avatar from "../../components/admin/Avatar";
import DataTable, { type Column } from "../../components/admin/DataTable";
import { formatDate } from "../../components/admin/format";
import NotFound from "../../components/common/NotFound";
import type { LoadState } from "../../components/common/useLoad";

interface Props {
  topUser: UserDto[];
  state: LoadState;
  onRetry: () => void;
}

const columns: Column<UserDto>[] = [
  {
    key: "author",
    header: "Author",
    primary: true,
    cell: (user) => (
      <div className="ad-person">
        <Avatar name={user.userName} src={user.avatar} />
        <div>
          <strong>{user.userName}</strong>
        </div>
      </div>
    ),
  },
  {
    key: "email",
    header: "Email",
    cell: (user) => user.email || <span className="ad-dim">No email</span>,
  },
  {
    key: "joined",
    header: "Joined",
    className: "is-nowrap",
    cell: (user) => formatDate(user.dateCreated),
  },
  {
    key: "posts",
    header: "Posts",
    className: "is-number",
    cell: (user) => <strong>{user.totalPost}</strong>,
  },
];

export default function TopUser({ topUser, state, onRetry }: Props) {
  return (
    <section className="ad-card">
      <div className="ad-card-head" style={{ paddingBottom: "1rem" }}>
        <h2>Top authors</h2>
        <p>The ten people with the most posts.</p>
      </div>
      <DataTable
        label="Top authors"
        columns={columns}
        rows={topUser}
        rowKey={(user) => user.id}
        loading={state === "loading"}
        error={
          state === "error"
            ? { text: "Could not load top authors", onRetry }
            : null
        }
        empty={
          <NotFound
            text="No authors yet"
            hint="People appear here after they write a post."
          />
        }
      />
    </section>
  );
}
