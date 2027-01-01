import { Link } from "react-router-dom";
import { getFeature } from "../../../config/features";
import SoonBadge from "../../ui/SoonBadge";

const CREATE: { key: string; label: string; search?: string }[] = [
  { key: "write", label: "Bài viết" },
  { key: "albums", label: "Album" },
  { key: "projects", label: "Dự án" },
  { key: "notes", label: "Ghi chú", search: "?new=1" },
];

/** Các mục của nút tạo nhanh, dùng cho cả header lẫn nút nổi trên điện thoại. */
export default function CreateLinks({ onPick }: { onPick: () => void }) {
  return CREATE.map(({ key, label, search = "" }) => {
    const { icon: Icon, route = "/", status } = getFeature(key);
    return (
      <Link key={key} to={route + search} onClick={onPick}>
        <Icon aria-hidden />
        {label}
        {status === "soon" && <SoonBadge />}
      </Link>
    );
  });
}
