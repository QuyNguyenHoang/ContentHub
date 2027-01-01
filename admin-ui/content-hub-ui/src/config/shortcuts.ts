export interface Shortcut {
  keys: string[];
  label: string;
}

/** Danh sách phím tắt, dùng cho bảng "?" và trang trợ giúp. */
export const SHORTCUTS: { title: string; items: Shortcut[] }[] = [
  {
    title: "Ở mọi trang",
    items: [
      { keys: ["Ctrl", "K"], label: "Tìm trang, bài viết hoặc lệnh" },
      { keys: ["?"], label: "Mở bảng phím tắt này" },
      { keys: ["Esc"], label: "Đóng cửa sổ đang mở" },
    ],
  },
  {
    title: "Khi soạn bài",
    items: [
      { keys: ["/"], label: "Chèn khối" },
      { keys: ["Ctrl", "B"], label: "In đậm" },
      { keys: ["Ctrl", "I"], label: "In nghiêng" },
      { keys: ["Ctrl", "F"], label: "Tìm và thay thế" },
      { keys: ["Ctrl", "Z"], label: "Hoàn tác" },
      { keys: ["Ctrl", "Shift", "Z"], label: "Làm lại" },
      { keys: ["Alt", "↑", "↓"], label: "Đổi chỗ khối" },
    ],
  },
  {
    title: "Khi bình luận",
    items: [{ keys: ["Ctrl", "Enter"], label: "Gửi bình luận" }],
  },
  {
    title: "Khi xem video",
    items: [
      { keys: ["Cách"], label: "Phát hoặc dừng" },
      { keys: ["←", "→"], label: "Lùi hoặc tới 5 giây" },
      { keys: ["L"], label: "Đặt đoạn lặp" },
      { keys: ["F"], label: "Toàn màn hình" },
    ],
  },
];
