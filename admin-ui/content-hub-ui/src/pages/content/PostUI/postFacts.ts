/** Backend trả "No Category" khi bài chưa có danh mục. */
export const categoryOf = (name?: string | null) =>
  !name || name === "No Category" ? "No category" : name;

/** Nguồn do người dùng nhập, chỉ địa chỉ http(s) mới được làm thành liên kết. */
export const isWebAddress = (value?: string | null): value is string =>
  /^https?:\/\//i.test(value ?? "");

export const formatNumber = (value?: number | null) =>
  (value ?? 0).toLocaleString("vi-VN");
