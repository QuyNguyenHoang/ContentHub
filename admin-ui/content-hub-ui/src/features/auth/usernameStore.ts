import { createLocalStore } from "../../services/localStore";

/** Chỉ nhớ tên đăng nhập, không bao giờ lưu mật khẩu. */
export const usernameStore = createLocalStore<string>(
  "username",
  "",
  (value): value is string => typeof value === "string" && value.length <= 256,
);
