import { lazy, Suspense, useState } from "react";
import { BsChevronDown } from "react-icons/bs";
import { canSeeSoon } from "../../config/features";
import type { PlaceKey } from "../../config/soon/places";
import useRoles from "../hooks/useRoles";
import SoonBadge from "./SoonBadge";
import "./ui.css";

const SoonShelfList = lazy(() => import("./SoonShelfList"));

/**
 * Các chức năng sắp có của một trang, gom trong một khung đóng sẵn để không
 * lấn phần đang dùng được. Danh mục chỉ được tải khi người dùng mở khung.
 */
export default function SoonShelf({ place }: { place: PlaceKey }) {
  const roles = useRoles();
  const [open, setOpen] = useState(false);
  if (!canSeeSoon(roles)) return null;
  return (
    <details
      className="ui-shelf"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        Sắp có ở đây <SoonBadge />
        <BsChevronDown aria-hidden />
      </summary>
      {open && (
        <Suspense fallback={<p role="status">Đang mở danh sách...</p>}>
          <SoonShelfList place={place} roles={roles} />
        </Suspense>
      )}
    </details>
  );
}
