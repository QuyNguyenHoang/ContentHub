import { useEffect, useState } from "react";
import { BsSearch } from "react-icons/bs";

const WAIT_MS = 250;

interface Props {
  value: string;
  onSearch: (value: string) => void;
}

/** Giữ chữ đang gõ tại chỗ, dừng tay mới tìm. Đổi địa chỉ theo từng phím sẽ làm rơi chữ. */
export default function PostSearch({ value, onSearch }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  if (draft !== null && draft === value) setDraft(null);

  useEffect(() => {
    if (draft === null) return;
    const timer = setTimeout(() => onSearch(draft), WAIT_MS);
    return () => clearTimeout(timer);
  }, [draft, onSearch]);

  return (
    <label className="pl-search">
      <span className="ad-sr">Tìm trong bài viết</span>
      <BsSearch aria-hidden />
      <input
        type="search"
        className="ad-input"
        placeholder="Tìm theo tên hoặc nội dung"
        value={draft ?? value}
        onChange={(event) => setDraft(event.target.value)}
      />
    </label>
  );
}
