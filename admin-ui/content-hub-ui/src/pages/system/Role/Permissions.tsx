import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { PermissionDto } from "../../../api/system/role.api";
import Button from "../../../components/admin/Button";
import ErrorState from "../../../components/admin/ErrorState";
import SkeletonRows from "../../../components/admin/SkeletonRows";
import NotFound from "../../../components/common/NotFound";
import "./Permissions.css";

interface Props {
  loading: boolean;
  onRetry: () => void;
  permissions: PermissionDto | null;
  setPermissions: React.Dispatch<React.SetStateAction<PermissionDto | null>>;
  savePermissions: (data: PermissionDto) => Promise<void>;
}

export default function Permission({
  loading,
  onRetry,
  permissions,
  setPermissions,
  savePermissions,
}: Props) {
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const groups = useMemo(() => {
    if (!permissions) return {};

    return permissions.roleClaims.reduce<
      Record<string, typeof permissions.roleClaims>
    >((acc, claim) => {
      const module = claim.value.split(".")[1] ?? "Other";

      acc[module] ??= [];
      acc[module].push(claim);

      return acc;
    }, {});
  }, [permissions]);

  const togglePermission = (value: string) => {
    if (!permissions) return;

    setPermissions({
      ...permissions,
      roleClaims: permissions.roleClaims.map((p) =>
        p.value === value ? { ...p, selected: !p.selected } : p,
      ),
    });
  };

  const toggleModule = (module: string, checked: boolean) => {
    if (!permissions) return;

    setPermissions({
      ...permissions,
      roleClaims: permissions.roleClaims.map((p) =>
        (p.value.split(".")[1] ?? "Other") === module
          ? { ...p, selected: checked }
          : p,
      ),
    });
  };

  const handleSave = async () => {
    if (!permissions) return;

    try {
      setSaving(true);
      await savePermissions(permissions);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !permissions)
    return (
      <section className="ad-card">
        {loading ? (
          <SkeletonRows />
        ) : (
          <ErrorState text="Could not load permissions" onRetry={onRetry} />
        )}
      </section>
    );

  if (permissions.roleClaims.length === 0)
    return (
      <section className="ad-card">
        <NotFound text="This role has no permissions to choose from" />
      </section>
    );

  const selectedTotal = permissions.roleClaims.filter((x) => x.selected).length;

  return (
    <>
      <div className="ad-perms">
        {Object.entries(groups).map(([module, claims]) => {
          const total = claims.length;
          const selectedCount = claims.filter((x) => x.selected).length;

          return (
            <fieldset key={module} className="ad-card ad-perm">
              <legend className="ad-sr">{module}</legend>
              <label className="ad-perm-head">
                <input
                  type="checkbox"
                  aria-label={`All ${module} permissions`}
                  checked={total > 0 && selectedCount === total}
                  ref={(box) => {
                    if (box)
                      box.indeterminate =
                        selectedCount > 0 && selectedCount < total;
                  }}
                  onChange={(e) => toggleModule(module, e.target.checked)}
                />
                <strong>{module}</strong>
                <span>
                  {selectedCount}/{total}
                </span>
              </label>
              {claims.map((claim) => (
                <label key={`${claim.value}-${claim.displayName}`}>
                  <input
                    type="checkbox"
                    checked={claim.selected}
                    onChange={() => togglePermission(claim.value)}
                  />
                  {claim.displayName}
                </label>
              ))}
            </fieldset>
          );
        })}
      </div>

      <div className="ad-card ad-savebar">
        <span className="ad-count">
          <strong>{selectedTotal}</strong> of {permissions.roleClaims.length}{" "}
          selected
        </span>
        <div className="ad-actions">
          <Button onClick={() => navigate("/admin/roles")}>Cancel</Button>
          <Button variant="primary" loading={saving} onClick={handleSave}>
            {saving ? "Saving..." : "Save permissions"}
          </Button>
        </div>
      </div>
    </>
  );
}
