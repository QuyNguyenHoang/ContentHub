import { isAxiosError } from "axios";

/** Câu báo lỗi cho người dùng. Chỉ lấy lời của máy chủ khi nó là câu chữ ngắn gọn. */
export const readError = (error: unknown, fallback: string): string => {
  if (!isAxiosError(error)) return fallback;
  if (!error.response)
    return "Could not reach the server. Check your connection and try again.";
  const { status, data } = error.response;
  if (status === 401) return "Your session has ended. Sign in again.";
  if (status === 403) return "Your account is not allowed to do this.";
  const text: unknown = typeof data === "string" ? data : data?.message;
  const readable =
    typeof text === "string" &&
    text.length > 0 &&
    text.length < 160 &&
    !/exception|entity|<html/i.test(text);
  return status < 500 && readable ? text : fallback;
};
