import { formatNumber } from "./postFacts";
import "./StatusTabs.css";

interface Props {
  value: string;
  options: readonly string[];
  /** Chưa tải xong hoặc tải lỗi thì là null, khi đó chỉ hiện tên. */
  counts: { status: string; count: number }[] | null;
  onChange: (value: string) => void;
}

/** Lọc bài theo trạng thái, kèm số bài của từng trạng thái. Giá trị "" là tất cả. */
export default function StatusTabs({
  value,
  options,
  counts,
  onChange,
}: Props) {
  const countOf = (status: string) =>
    status
      ? counts?.find((item) => item.status === status)?.count
      : counts?.reduce((total, { count }) => total + count, 0);

  return (
    <div className="ad-status-tabs" role="group" aria-label="Filter by status">
      {["", ...options].map((status) => {
        const count = countOf(status);
        return (
          <button
            key={status}
            type="button"
            aria-pressed={value === status}
            onClick={() => onChange(status)}
          >
            {status || "All"}
            {count !== undefined && <span>{formatNumber(count)}</span>}
          </button>
        );
      })}
    </div>
  );
}
