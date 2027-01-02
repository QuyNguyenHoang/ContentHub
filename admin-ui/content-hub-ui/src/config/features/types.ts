import type { IconType } from "react-icons";

export type Role = "guest" | "user" | "admin";
export type FeatureStatus = "ready" | "soon";

export const GROUPS = {
  shell: "Khung giao diện",
  home: "Trang chủ công khai",
  auth: "Đăng nhập và bảo mật",
  profile: "Hồ sơ cá nhân",
  posts: "Danh sách bài viết",
  reader: "Đọc bài viết",
  editor: "Trình soạn bài",
  calendar: "Lịch nội dung",
  comments: "Bình luận",
  media: "Kho ảnh và video",
  viewer: "Xem và sửa media",
  share: "Chia sẻ",
  cv: "CV",
  projects: "Dự án",
  recruiter: "Dành cho nhà tuyển dụng",
  notes: "Ghi chú và lưu trữ",
  inbox: "Thông báo và tin nhắn",
  admin: "Quản trị",
  preferences: "Tùy chỉnh và tiện ích",
  ai: "Trợ lý AI",
} as const;

export type GroupKey = keyof typeof GROUPS;

export interface Feature {
  key: string;
  label: string;
  icon: IconType;
  /** Có route là có trang riêng. Không có là chức năng nhỏ nằm trong trang khác. */
  route?: string;
  group: GroupKey;
  /** Chỉ để giao diện gọn. Quyền thật do máy chủ kiểm tra. */
  roles: Role[];
  status: FeatureStatus;
  description: string;
  bullets?: string[];
  /** Mục của menu trái (khu người dùng hoặc khu quản trị). */
  menu?: "user" | "admin";
  /** Chỉ sáng khi đúng địa chỉ này, không tính trang con. */
  exact?: boolean;
  /** Khu quản trị đang dùng tiếng Anh nên cần tên riêng. */
  en?: { label: string; description: string; section: AdminSection };
  /** Endpoint máy chủ còn thiếu. Mục Soon không có trường này là phần giao diện chưa viết. */
  needs?: string[];
  /** Mã trong danh mục config/soon mà mục Soon này đã gộp vào, mã chính đứng đầu. */
  codes?: string[];
}

export type AdminSection = "Overview" | "Content" | "System";
