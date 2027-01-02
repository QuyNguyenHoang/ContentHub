import { useSelector } from "react-redux";
import { readRoles } from "../../config/features";
import type { RootState } from "../layouts/store/store";

/** Vai trò của người đang xem, dùng để ẩn hiện. Quyền thật do máy chủ kiểm tra. */
export default function useRoles() {
  return readRoles(useSelector((state: RootState) => state.auth.user?.roles));
}
