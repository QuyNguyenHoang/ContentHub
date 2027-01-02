/**
 * Khách có thấy mục Soon hay không. Người đã đăng nhập luôn thấy.
 * Bật lên thì các mục dành cho công chúng mở được mà không cần đăng nhập.
 */
export const SHOW_SOON_TO_GUESTS: boolean = false;

/** Nhóm trong danh mục chức năng. `slug` dùng trong địa chỉ trang. */
export const HUB_GROUPS = {
  A: { name: "Khám phá nội dung", slug: "kham-pha" },
  B: { name: "Sáng tạo nội dung", slug: "sang-tao" },
  C: { name: "Cộng đồng", slug: "cong-dong" },
  D: { name: "CV và portfolio", slug: "cv" },
  E: { name: "Tài liệu và media", slug: "tai-lieu" },
  F: { name: "Kiếm tiền", slug: "kiem-tien" },
  G: { name: "Tài khoản và riêng tư", slug: "tai-khoan" },
  H: { name: "Quản trị", slug: "quan-tri" },
  I: { name: "Kết nối và AI", slug: "ket-noi" },
  J: { name: "Học tập của lập trình viên", slug: "hoc-tap" },
  K: { name: "Năng suất cá nhân", slug: "nang-suat" },
  L: { name: "Kỹ thuật nền", slug: "van-hanh" },
  M: { name: "Đọc và ghi nhớ", slug: "doc" },
  N: { name: "Viết và thiết kế", slug: "viet" },
  P: { name: "Hộp công cụ lập trình viên", slug: "cong-cu" },
  Q: { name: "Nền tảng giao diện", slug: "nen-tang" },
  R: { name: "Luyện tập và mô phỏng", slug: "luyen-tap" },
  S: { name: "Trang thông tin và độ tin cậy", slug: "thong-tin" },
  T: { name: "Hỗ trợ và phản hồi", slug: "ho-tro" },
  U: { name: "Tăng trưởng", slug: "tang-truong" },
  V: { name: "Tuyển dụng", slug: "tuyen-dung" },
  W: { name: "Khách hàng và dự án ngoài", slug: "khach-hang" },
  X: { name: "Loại nội dung mở rộng", slug: "noi-dung-mo-rong" },
  Y: { name: "Cấu hình CMS", slug: "cau-hinh" },
  Z: { name: "Đa kênh", slug: "da-kenh" },
} as const;

export type GroupCode = keyof typeof HUB_GROUPS;

/** Tám khu để gom các nhóm cho dễ tìm. */
export const HUB_ZONES: {
  name: string;
  /** Tên ở khu người dùng, khi khu này có cả mục của quản trị. */
  memberName?: string;
  groups: GroupCode[];
}[] = [
  { name: "Khám phá", groups: ["A", "M", "X"] },
  { name: "Sáng tạo", groups: ["B", "N"] },
  { name: "Cộng đồng", groups: ["C", "T"] },
  { name: "Nghề nghiệp", groups: ["D", "V", "W"] },
  { name: "Tài liệu và công cụ", groups: ["E", "P"] },
  { name: "Kinh doanh", groups: ["F", "U"] },
  { name: "Cá nhân", groups: ["G", "J", "K", "R"] },
  {
    name: "Quản trị",
    memberName: "Kết nối và trợ giúp",
    groups: ["H", "I", "L", "Q", "S", "Y", "Z"],
  },
];

/**
 * Trang đang có chứa nút Soon. `old` là các nút Soon cũ trên trang đó, mục nào
 * đã được nút cũ nhắc tới thì không hiện thêm lần nữa.
 */
export const PLACES = {
  reader: { label: "Trang đọc bài", route: "/posts", old: [] },
  posts: { label: "Danh sách bài viết", route: "/posts", old: [] },
  saved: { label: "Đã lưu", route: "/collections", old: [] },
  offline: { label: "Đọc khi mất mạng", route: "/offline", old: [] },
  editor: {
    label: "Trình soạn bài",
    route: "/new",
    old: ["editor-publish", "ai-editor"],
  },
  calendar: { label: "Lịch nội dung", route: "/calendar", old: [] },
  ideas: { label: "Bảng ý tưởng", route: "/ideas", old: [] },
  notes: { label: "Ghi chú", route: "/notes", old: [] },
  comments: {
    label: "Bình luận của bài viết",
    route: "/posts",
    old: ["comments-more"],
  },
  cv: { label: "Tạo CV theo mẫu", route: "/cv", old: [] },
  projects: { label: "Dự án", route: "/projects", old: [] },
  player: { label: "Xem video", route: "/player", old: [] },
  profile: { label: "Tài khoản", route: "/profile", old: ["profile-privacy"] },
  appearance: { label: "Tùy chỉnh giao diện", route: "/appearance", old: [] },
  privacy: { label: "Quyền riêng tư", route: "/privacy", old: [] },
  help: { label: "Trợ giúp", route: "/help", old: ["feedback"] },
  dashboard: { label: "Tổng quan", route: "/admin/dashboard", old: [] },
  "admin-posts": {
    label: "Quản lý bài viết",
    route: "/admin/posts",
    old: [],
  },
  "admin-tags": { label: "Quản lý thẻ", route: "/admin/tags", old: [] },
  "admin-users": { label: "Người dùng", route: "/admin/users", old: [] },
  "admin-roles": { label: "Vai trò và quyền", route: "/admin/roles", old: [] },
  "admin-test": { label: "Trạng thái API", route: "/admin/test", old: [] },
} as const satisfies Record<
  string,
  { label: string; route: string; old: readonly string[] }
>;

export type PlaceKey = keyof typeof PLACES;
