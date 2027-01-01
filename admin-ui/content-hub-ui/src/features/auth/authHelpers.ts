import { isAxiosError } from "axios";
import type { TokenPayload } from "../../api/extensions/decodeToken";

export const readAuthError = (error: unknown, fallback: string): string => {
  if (!isAxiosError(error)) return fallback;
  if (!error.response)
    return "Could not reach the server. Check your connection and try again.";
  const message: unknown = error.response.data?.message;
  return error.response.status < 500 && typeof message === "string" && message
    ? message
    : fallback;
};

/** Trang sẽ mở sau khi đăng nhập: trang đang định vào, hoặc trang chính theo vai trò. */
export const landingPage = (user: TokenPayload | null, state: unknown) => {
  const from = (state as { from?: unknown } | null)?.from;
  if (typeof from === "string") return from;
  return user?.roles.split(";").includes("admin") ? "/admin" : "/home";
};

/** Đưa con trỏ tới ô sai đầu tiên, sau khi React vẽ xong lỗi. */
export const focusFirstError = (form: HTMLFormElement) =>
  requestAnimationFrame(() =>
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
  );
