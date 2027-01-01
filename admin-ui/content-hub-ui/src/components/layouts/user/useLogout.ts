import { useAuth0 } from "@auth0/auth0-react";
import { useDispatch } from "react-redux";
import { authApi } from "../../../api/auth/auth.api";
import { offlineStore } from "../../../features/offline/offlineStore";
import { logout } from "../store/slices/authSlice";

/** Trả về false khi máy chủ chưa xóa được phiên, lúc đó người dùng vẫn đang đăng nhập. */
export default function useLogout() {
  const dispatch = useDispatch();
  const { logout: auth0Logout } = useAuth0();

  return async () => {
    try {
      await authApi.logOut();
    } catch {
      return false;
    }
    offlineStore.set([]);
    dispatch(logout());
    void auth0Logout({ logoutParams: { returnTo: window.location.origin } });
    return true;
  };
}
