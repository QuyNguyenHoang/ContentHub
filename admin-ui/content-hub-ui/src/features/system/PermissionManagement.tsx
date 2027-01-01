import { useCallback, useEffect, useState } from "react";
import { roleApi, type PermissionDto } from "../../api/system/role.api";
import Permission from "../../pages/system/Role/Permissions";
import { readError } from "../../components/common/readError";
import Toast from "../../components/common/Toast";
import { useParams } from "react-router-dom";
import PageHeader from "../../components/admin/PageHeader";

export default function PermissionManagement() {
  const { roleId } = useParams();
  // Toast
  const [alertColor, setAlertColor] = useState<"success" | "danger">("success");
  const [message, setMessage] = useState("");
  const [showToast, setShowToast] = useState(false);

  const showAlert = (message: string, color: "success" | "danger") => {
    setMessage(message);
    setAlertColor(color);
    setShowToast(true);
  };
  const [loading, setLoading] = useState(true);
  //Permission
  const [permissions, setPermissions] = useState<PermissionDto | null>(null);
  const loadPermissions = useCallback(async () => {
    try {
      setLoading(true);
      if (!roleId) return;
      const res = await roleApi.getPermissions(roleId);
      setPermissions(res.data);
    } catch (error) {
      console.error("Load permissions failed:", error);
      showAlert("Could not load permissions", "danger");
    } finally {
      setLoading(false);
    }
  }, [roleId]);
  useEffect(() => {
    loadPermissions();
  }, [loadPermissions]);
  //Save change
  const savePermissions = async () => {
    if (!permissions) return;
    try {
      await roleApi.savePermissions(permissions);
      showAlert("Permissions saved", "success");
    } catch (error) {
      console.error("Save permissions failed:", error);
      showAlert(readError(error, "Could not save permissions"), "danger");
    }
  };
  return (
    <div className="ad-page">
      <PageHeader
        title={
          permissions?.roleName
            ? `Permissions for ${permissions.roleName}`
            : "Permissions"
        }
        description="Tick what people with this role are allowed to do, then save."
      />
      <Permission
        loading={loading}
        onRetry={loadPermissions}
        permissions={permissions}
        setPermissions={setPermissions}
        savePermissions={savePermissions}
      />
      <Toast
        showToast={showToast}
        message={message}
        alertColor={alertColor}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
}
