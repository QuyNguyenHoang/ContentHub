import { isAxiosError } from "axios";

const BY_STATUS: Record<number, string> = {
  401: "Phiên đăng nhập đã hết. Hãy đăng nhập lại.",
  403: "Tài khoản của bạn không được làm việc này.",
  404: "Không tìm thấy nội dung này. Có thể nó đã bị xóa.",
  409: "Nội dung vừa được người khác thay đổi. Tải lại rồi thử lại.",
  413: "File quá lớn.",
  422: "Thông tin gửi lên chưa đúng. Kiểm tra lại các ô đã nhập.",
  429: "Bạn thao tác quá nhanh. Đợi một lát rồi thử lại.",
};

/**
 * Câu báo lỗi tiếng Việt cho khu người dùng. `known` dịch những câu máy chủ trả về
 * mà trang đã biết trước, các câu lạ thì không hiện nguyên văn.
 */
export const explainError = (
  error: unknown,
  fallback: string,
  known: Record<string, string> = {},
): string => {
  if (!isAxiosError(error)) return fallback;
  if (!error.response)
    return navigator.onLine
      ? "Không kết nối được máy chủ. Thử lại sau ít phút."
      : "Bạn đang mất mạng.";
  const { status, data } = error.response;
  const text = JSON.stringify(data ?? "");
  const match = Object.keys(known).find((part) => text.includes(part));
  if (match) return known[match];
  if (status >= 500) return "Máy chủ đang gặp lỗi. Thử lại sau ít phút.";
  return BY_STATUS[status] ?? fallback;
};
