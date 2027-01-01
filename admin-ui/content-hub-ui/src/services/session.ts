import { isAxiosError, type InternalAxiosRequestConfig } from "axios";
import { renewSession } from "../api/auth/withSession";
import store from "../components/layouts/store/store";
import axiosClient from "../config/axiosClient";
import { setStorageOwner } from "./localStore";

type Retried = InternalAxiosRequestConfig & { retried?: boolean };

let waiting: {
  promise: Promise<boolean>;
  finish: (ok: boolean) => void;
} | null = null;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

/** Nhiều lời gọi cùng hết phiên thì chờ chung một hộp đăng nhập. */
const askToSignIn = () => {
  if (!waiting) {
    let finish: (ok: boolean) => void = () => undefined;
    const promise = new Promise<boolean>((resolve) => {
      finish = resolve;
    });
    waiting = { promise, finish };
    changed();
  }
  return waiting.promise;
};

/** Hộp đăng nhập gọi hàm này khi đăng nhập xong (true) hoặc bị đóng (false). */
export const finishSignIn = (ok: boolean) => {
  waiting?.finish(ok);
  waiting = null;
  changed();
};

export const sessionPrompt = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  isOpen: () => waiting !== null,
};

/** Hết phiên: tự xin phiên mới, không được thì mời đăng nhập rồi gửi lại lời gọi dở. */
export const keepSession = () =>
  axiosClient.interceptors.response.use(undefined, async (error: unknown) => {
    const config = isAxiosError(error)
      ? (error.config as Retried | undefined)
      : undefined;
    if (
      !isAxiosError(error) ||
      error.response?.status !== 401 ||
      !config ||
      config.retried ||
      config.url?.includes("/api/admin/auth/") ||
      !store.getState().auth.accessToken
    )
      throw error;

    config.retried = true;
    try {
      await renewSession();
    } catch (reason) {
      // Mất mạng thì đăng nhập lại cũng không được, để trang tự báo lỗi
      if (isAxiosError(reason) && !reason.response) throw error;
      if (!(await askToSignIn())) throw error;
    }
    return axiosClient(config);
  });

store.subscribe(() =>
  setStorageOwner(store.getState().auth.user?.userId ?? ""),
);
