import { Link } from "react-router-dom";
import { FEATURES } from "../../config/features";
import { getHubItem } from "../../config/soon";

const merged = FEATURES.filter(({ codes }) => codes);

/** Các mục Soon có từ trước và mã mà chúng đã gộp vào. */
export default function MergedList() {
  return (
    <section className="ar-group">
      <p>
        {merged.length} mục Soon có từ trước. Nút và địa chỉ cũ vẫn dùng được,
        nội dung chi tiết lấy từ mã bên cạnh.
      </p>
      <ul className="ad-card ar-merged">
        {merged.map(({ key, label, route, codes = [] }) => (
          <li key={key}>
            <div>
              <strong>{label}</strong>
              {route && <small>{route}</small>}
            </div>
            <span>
              {codes.map((code) => (
                <Link key={code} to={`/admin/roadmap/${code}`}>
                  {code} {getHubItem(code)?.name}
                </Link>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
