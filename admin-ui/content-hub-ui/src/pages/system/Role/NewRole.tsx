import type { RoleRequest, RoleResponse } from "../../../api/system/role.api";
import Button from "../../../components/admin/Button";
import Field from "../../../components/admin/Field";
import Modal from "../../../components/admin/Modal";

/** Phần kiểm tra quyền dựa vào đúng hai tên này, đổi tên sẽ làm mất quyền truy cập. */
const SYSTEM_ROLES = ["admin", "user"];

interface Props {
  editing: RoleResponse | null;
  roleForm: RoleRequest;
  setRoleForm: React.Dispatch<React.SetStateAction<RoleRequest>>;
  openNewRole: boolean;
  setOpenNewRole: React.Dispatch<React.SetStateAction<boolean>>;
  handleSave: () => Promise<void>;
  saving?: boolean;
}

export default function NewRole({
  editing,
  roleForm,
  setRoleForm,
  openNewRole,
  setOpenNewRole,
  handleSave,
  saving = false,
}: Props) {
  const closeForm = () => {
    setRoleForm({
      name: "",
      displayName: "",
    });

    setOpenNewRole(false);
  };

  const nameLocked = Boolean(
    editing && SYSTEM_ROLES.includes(editing.name.toLowerCase()),
  );
  const isMissing = !roleForm.name.trim() || !roleForm.displayName.trim();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isMissing) return;

    await handleSave();
  };

  if (!openNewRole) return null;

  const change = (key: keyof RoleRequest, value: string) =>
    setRoleForm((prev) => ({ ...prev, [key]: value }));

  return (
    <Modal
      kind="drawer"
      title={editing ? "Edit role" : "New role"}
      description={
        editing ? undefined : "Choose its permissions after you create it."
      }
      busy={saving}
      closeOnBackdrop
      onClose={closeForm}
      onSubmit={handleSubmit}
      footer={
        <>
          <Button onClick={closeForm} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={saving}
            disabled={isMissing}
          >
            {saving ? "Saving..." : editing ? "Save changes" : "Create role"}
          </Button>
        </>
      }
    >
      <div className="ad-form">
        <Field
          label="System name"
          hint={
            nameLocked
              ? "Sign-in checks use this name, so it cannot change."
              : "Unique, for example admin."
          }
          required
        >
          {(id) => (
            <input
              id={id}
              data-autofocus={nameLocked ? undefined : true}
              className="ad-input"
              required
              readOnly={nameLocked}
              value={roleForm.name}
              onChange={(e) => change("name", e.target.value)}
            />
          )}
        </Field>
        <Field
          label="Display name"
          hint="What people see, for example Administrator."
          required
        >
          {(id) => (
            <input
              id={id}
              className="ad-input"
              required
              value={roleForm.displayName}
              onChange={(e) => change("displayName", e.target.value)}
            />
          )}
        </Field>
      </div>
    </Modal>
  );
}
