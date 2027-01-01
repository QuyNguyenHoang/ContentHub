import { isAxiosError } from "axios";
import { loginSuccess } from "../../components/layouts/store/slices/authSlice";
import store from "../../components/layouts/store/store";
import { decodeToken } from "../extensions/decodeToken";
import { authApi } from "./auth.api";

let renewing: Promise<void> | null = null;

/** Mỗi refresh token chỉ dùng được một lần, nên các lời gọi cùng lúc phải chờ chung. */
export const renewSession = () => {
  renewing ??= authApi
    .refreshTokenApi()
    .then(({ data: { token } }) => {
      const user = decodeToken(token);
      if (!user) throw new Error("Invalid token");
      store.dispatch(loginSuccess({ token, user }));
    })
    .finally(() => {
      renewing = null;
    });
  return renewing;
};

/**
 * Gọi API. Nếu phiên đăng nhập vừa hết hạn thì xin token mới rồi gọi lại một lần,
 * để người đang điền form dài không bị mất nội dung.
 */
export const withSession = async <T>(request: () => Promise<T>): Promise<T> => {
  try {
    return await request();
  } catch (error) {
    if (!isAxiosError(error) || error.response?.status !== 401) throw error;
    try {
      await renewSession();
    } catch {
      throw error;
    }
    return request();
  }
};
