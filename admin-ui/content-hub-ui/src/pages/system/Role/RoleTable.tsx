import type { ReactNode } from "react";
import { BsPencil, BsShieldLock } from "react-icons/bs";
import { Link } from "react-router-dom";
import type { RoleResponse } from "../../../api/system/role.api";
import { IconButton } from "../../../components/admin/Button";
import DataTable from "../../../components/admin/DataTable";

interface Props {
  roles: RoleResponse[];
  loading: boolean;
  error: { text: string; onRetry: () => void } | null;
  empty: ReactNode;
  onEdit: (role: RoleResponse) => void;
  selectedRoleId: string[];
  handleSelectRole: (id: string) => void;
  handleToggleSelectRole: () => void;
}

export default function RoleTable({
  roles,
  loading,
  error,
  empty,
  onEdit,
  selectedRoleId,
  handleSelectRole,
  handleToggleSelectRole,
}: Props) {
  return (
    <DataTable
      label="Roles"
      rows={roles}
      rowKey={(role) => role.id}
      loading={loading}
      error={error}
      empty={empty}
      selection={{
        ids: selectedRoleId,
        onToggle: handleSelectRole,
        onToggleAll: handleToggleSelectRole,
        nameOf: (role) => role.name,
      }}
      columns={[
        {
          key: "displayName",
          header: "Display name",
          primary: true,
          cell: (role) => <strong>{role.displayName}</strong>,
        },
        {
          key: "name",
          header: "System name",
          cell: (role) => <span className="ad-dim">{role.name}</span>,
        },
        {
          key: "actions",
          header: "Actions",
          className: "is-end",
          cell: (role) => (
            <div className="ad-row-actions">
              <IconButton label="Edit role" onClick={() => onEdit(role)}>
                <BsPencil />
              </IconButton>
              <Link
                className="ad-btn"
                to={`/admin/roles/${role.id}/permissions`}
              >
                <BsShieldLock aria-hidden /> Permissions
              </Link>
            </div>
          ),
        },
      ]}
    />
  );
}
