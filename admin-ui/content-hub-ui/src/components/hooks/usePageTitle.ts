import { useEffect } from "react";

/** Tiêu đề tab cho trang có tên riêng, không lấy được từ địa chỉ. */
export default function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | ContentHub`;
  }, [title]);
}
