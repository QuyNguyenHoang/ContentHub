import { useCallback, useEffect, useState } from "react";
import { BsPlusLg, BsTrash3 } from "react-icons/bs";
import {
  roleApi,
  type RoleRequest,
  type RoleResponse,
} from "../../api/system/role.api";
import Button from "../../components/admin/Button";
import { plural } from "../../components/admin/format";
import PageHeader from "../../components/admin/PageHeader";
import useConfirm from "../../components/admin/useConfirm";
import NotFound from "../../components/common/NotFound";
import Paging from "../../components/common/PagingComponent";
import SearchBox from "../../components/common/SearchBox";
import { readError } from "../../components/common/readError";
import Toast from "../../components/common/Toast";
import NewRole from "../../pages/system/Role/NewRole";
import RolePreview from "../../pages/system/Role/RolePreview";
import RoleTable from "../../pages/system/Role/RoleTable";
import SoonShelf from "../../components/ui/SoonShelf";

export default function RoleManagement() {
  const [roles, setRoles] = useState<RoleResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const { confirm, dialog: confirmDialog } = useConfirm();

  const [keyword, setKeyword] = useState("");

  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 10;

  const [pageCount, setPageCount] = useState(1);

  // Selected Roles
  const [selectedRoleId, setSelectedRoleId] = useState<string[]>([]);

  // Toast
  const [alertColor, setAlertColor] = useState<"success" | "danger">("success");
  const [message, setMessage] = useState("");
  const [showToast, setShowToast] = useState(false);

  const showAlert = (message: string, color: "success" | "danger") => {
    setMessage(message);
    setAlertColor(color);
    setShowToast(true);
  };

  //Load role
  const loadRoles = useCallback(async () => {
    try {
      setLoading(true);

      const res = await roleApi.getRolePaging({
        keyword,
        pageNumber,
        pageSize,
      });

      setRoles(res.data.results);
      setLoadFailed(false);
      setPageCount(res.data.pageCount);
    } catch (error) {
      console.error("Load roles failed:", error);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [keyword, pageNumber]);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const [previewing, setPreviewing] = useState(false);
  const countRole = selectedRoleId.length;

  const handleSelectRole = (id: string) => {
    setSelectedRoleId((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleToggleSelectRole = () => {
    if (selectedRoleId.length === roles.length) {
      setSelectedRoleId([]);
    } else {
      setSelectedRoleId(roles.map((r) => r.id));
    }
  };

  //New Role
  const [openNewRole, setOpenNewRole] = useState(false);
  const [roleForm, setRoleForm] = useState<RoleRequest>({
    name: "",
    displayName: "",
  });
  const [editingRole, setEditingRole] = useState<RoleResponse | null>(null);
  const [saving, setSaving] = useState(false);
  const handleSave = async () => {
    try {
      setSaving(true);
      if (editingRole) await roleApi.update(editingRole.id, roleForm);
      else await roleApi.create(roleForm);
      await loadRoles();
      setRoleForm({
        name: "",
        displayName: "",
      });
      showAlert(editingRole ? "Role updated" : "Role created", "success");
      setOpenNewRole(false);
    } catch (error) {
      console.error("Save role failed:", error);
      showAlert(readError(error, "Could not save this role"), "danger");
    } finally {
      setSaving(false);
    }
  };
  //Delete
  const handleDeleteRoles = async () => {
    const accepted = await confirm({
      title: `Delete ${plural(countRole, "role")}?`,
      text: "People with this role lose its permissions. This cannot be undone.",
      action: "Delete",
    });
    if (!accepted) return;
    try {
      const res = await roleApi.deleteRoles(selectedRoleId);
      await loadRoles();
      setSelectedRoleId([]);
      showAlert(
        `Deleted ${plural(res.data.deletedCount ?? countRole, "role")}`,
        "success",
      );
    } catch (error) {
      console.error("Delete roles failed:", error);
      showAlert(
        readError(error, "Could not delete the selected roles"),
        "danger",
      );
    }
  };
  return (
    <div className="ad-page">
      <PageHeader
        title="Roles"
        description="A role is a set of permissions you can give to people."
      >
        <Button onClick={() => setPreviewing(true)}>
          Preview menus by role
        </Button>
        <Button
          variant="primary"
          icon={<BsPlusLg aria-hidden />}
          onClick={() => {
            setEditingRole(null);
            setOpenNewRole(true);
          }}
        >
          New role
        </Button>
      </PageHeader>

      <section className="ad-card">
        <div className="ad-toolbar">
          <SearchBox
            placeholder="Search roles"
            keyword={keyword}
            onChangeKeyword={(value) => {
              setKeyword(value);
              setPageNumber(1);
            }}
            loadData={loadRoles}
          />
        </div>

        {countRole > 0 && (
          <div className="ad-bulk">
            {plural(countRole, "role")} selected
            <Button
              variant="danger"
              icon={<BsTrash3 aria-hidden />}
              onClick={() => handleDeleteRoles()}
            >
              Delete
            </Button>
          </div>
        )}

        <RoleTable
          roles={roles}
          loading={loading}
          error={
            loadFailed
              ? { text: "Could not load roles", onRetry: loadRoles }
              : null
          }
          empty={
            <NotFound
              text="No roles found"
              hint={keyword ? "Try another search." : "Create the first role."}
            />
          }
          onEdit={(role) => {
            setEditingRole(role);
            setRoleForm({
              name: role.name,
              displayName: role.displayName ?? "",
            });
            setOpenNewRole(true);
          }}
          selectedRoleId={selectedRoleId}
          handleSelectRole={handleSelectRole}
          handleToggleSelectRole={handleToggleSelectRole}
        />

        <Paging
          currentPage={pageNumber}
          totalPages={pageCount}
          onPageChange={setPageNumber}
        />
      </section>

      <SoonShelf place="admin-roles" />
      <NewRole
        editing={editingRole}
        saving={saving}
        roleForm={roleForm}
        setRoleForm={setRoleForm}
        openNewRole={openNewRole}
        setOpenNewRole={setOpenNewRole}
        handleSave={handleSave}
      />
      {previewing && <RolePreview onClose={() => setPreviewing(false)} />}
      {confirmDialog}
      <Toast
        showToast={showToast}
        message={message}
        alertColor={alertColor}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
}
