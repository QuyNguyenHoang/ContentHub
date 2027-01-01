import { Link } from "react-router-dom";

interface Props {
  label: string;
  /** Có `to` thì nhãn là liên kết mở danh sách tương ứng. */
  items: { key: string; label: string; value: number; to?: string }[];
  /** Hiện thêm tỉ lệ phần trăm trên tổng. */
  share?: boolean;
}

/** Biểu đồ thanh ngang: mọi thanh chung một gốc, số đặt ở cuối dòng. */
export default function BarList({ label, items, share = false }: Props) {
  const max = Math.max(1, ...items.map((item) => item.value));
  const total = items.reduce((sum, item) => sum + item.value, 0);

  return (
    <ul className="ad-bars" aria-label={label}>
      {items.map((item) => {
        const percent = total ? Math.round((item.value / total) * 100) : 0;
        return (
          <li key={item.key} title={`${item.label}: ${item.value}`}>
            <span className="ad-bar-label">
              {item.to ? (
                <Link className="ad-link" to={item.to}>
                  {item.label}
                </Link>
              ) : (
                item.label
              )}
            </span>
            <span className="ad-bar-track" aria-hidden>
              <span style={{ width: `${(item.value / max) * 100}%` }} />
            </span>
            <span className="ad-bar-value">
              {item.value.toLocaleString("vi-VN")}
              {share && <small>{percent}%</small>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
