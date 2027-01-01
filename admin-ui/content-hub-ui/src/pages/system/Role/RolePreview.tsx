import { useState } from "react";
import Badge from "../../../components/admin/Badge";
import Button from "../../../components/admin/Button";
import Modal from "../../../components/admin/Modal";
import FilterTabs from "../../../components/ui/FilterTabs";
import {
  ADMIN_SECTIONS,
  canUse,
  FEATURES,
  userMenu,
  type Role,
} from "../../../config/features";

const ROLES: { value: Role; label: string }[] = [
  { value: "guest", label: "Signed out" },
  { value: "user", label: "Member" },
  { value: "admin", label: "Admin" },
];

/** Xem trước menu mà mỗi vai trò nhìn thấy. */
export default function RolePreview({ onClose }: { onClose: () => void }) {
  const [role, setRole] = useState<Role>("user");
  const menus = [
    ...userMenu([role]),
    ...ADMIN_SECTIONS.map((section) => ({
      title: `Admin: ${section}`,
      items: FEATURES.filter(
        (feature) =>
          feature.menu === "admin" &&
          feature.en?.section === section &&
          canUse(feature, [role]),
      ),
    })),
  ].filter(({ items }) => items.length > 0);

  return (
    <Modal
      title="Preview menus by role"
      description="This shows what the site displays. The server decides what each role can really do."
      size="lg"
      onClose={onClose}
      footer={<Button onClick={onClose}>Close</Button>}
    >
      <FilterTabs
        label="Role"
        options={ROLES}
        value={role}
        onChange={setRole}
      />
      <div className="ad-role-preview">
        {menus.map(({ title, items }) => (
          <section key={title}>
            <h3>{title}</h3>
            <ul>
              {items.map(({ key, icon: Icon, label, en, status }) => (
                <li key={key}>
                  <Icon aria-hidden /> {en?.label ?? label}
                  {status === "soon" && <Badge tone="warning">Soon</Badge>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Modal>
  );
}
