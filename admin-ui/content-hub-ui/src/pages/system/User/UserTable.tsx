import type { ReactNode } from "react";
import type { UserDto } from "../../../api/system/user.api";
import Avatar from "../../../components/admin/Avatar";
import Badge from "../../../components/admin/Badge";
import DataTable, { type Column } from "../../../components/admin/DataTable";
import { formatDate, formatDateTime } from "../../../components/admin/format";

interface Props {
  users: UserDto[];
  selectedIds: string[];
  onSelect: (ids: string[]) => void;
  loading: boolean;
  error: { text: string; onRetry: () => void } | null;
  empty: ReactNode;
  setShowUserDetail: (id: string | null) => void;
}

const fullName = (user: UserDto) =>
  `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.userName;

const columns: Column<UserDto>[] = [
  {
    key: "user",
    header: "User",
    primary: true,
    values: (user) => ({
      Name: fullName(user),
      Email: user.email,
      Admin: user.isAdmin ? "Yes" : "No",
    }),
    cell: (user) => (
      <div className="ad-person">
        <Avatar name={fullName(user)} src={user.avatar} />
        <div>
          {/* Bấm vào nút sẽ lan lên cả dòng, nơi mở cửa sổ chi tiết */}
          <button type="button" className="ad-link">
            {fullName(user)}
          </button>{" "}
          {user.isAdmin && <Badge tone="accent">Admin</Badge>}
          <small>{user.email}</small>
        </div>
      </div>
    ),
  },
  {
    key: "id",
    header: "ID",
    className: "is-nowrap",
    values: (user) => ({ ID: user.userId }),
    cell: (user) => <span className="ad-dim">{"0000" + user.userId}</span>,
  },
  {
    key: "userName",
    header: "Username",
    values: (user) => ({ Username: user.userName }),
    cell: (user) => user.userName,
  },
  {
    key: "status",
    header: "Status",
    values: (user) => ({ Status: user.isActive ? "Active" : "Blocked" }),
    cell: (user) =>
      user.isActive ? (
        <Badge tone="success">Active</Badge>
      ) : (
        <Badge tone="danger">Blocked</Badge>
      ),
  },
  {
    key: "dob",
    header: "Date of birth",
    className: "is-nowrap",
    values: (user) => ({ "Date of birth": user.dob?.slice(0, 10) }),
    cell: (user) => formatDate(user.dob),
  },
  {
    key: "created",
    header: "Joined",
    className: "is-nowrap",
    values: (user) => ({ Joined: user.dateCreated }),
    cell: (user) => formatDateTime(user.dateCreated),
  },
  {
    key: "login",
    header: "Last sign-in",
    className: "is-nowrap",
    values: (user) => ({ "Last sign-in": user.lastLoginDate }),
    cell: (user) => formatDateTime(user.lastLoginDate),
  },
];

export default function UserTable({
  users,
  selectedIds,
  onSelect,
  loading,
  error,
  empty,
  setShowUserDetail,
}: Props) {
  return (
    <DataTable
      label="Users"
      columns={columns}
      rows={users}
      rowKey={(user) => user.id}
      loading={loading}
      error={error}
      empty={empty}
      selection={{
        ids: selectedIds,
        onToggle: (id) =>
          onSelect(
            selectedIds.includes(id)
              ? selectedIds.filter((item) => item !== id)
              : [...selectedIds, id],
          ),
        onToggleAll: () =>
          onSelect(
            selectedIds.length === users.length
              ? []
              : users.map(({ id }) => id),
          ),
        nameOf: fullName,
      }}
      onRowClick={(user) => setShowUserDetail(user.id)}
    />
  );
}
