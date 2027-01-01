/** Tải chữ về thành file, chạy hoàn toàn trên trình duyệt. */
export const downloadText = (name: string, text: string, type: string) => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  // Trình duyệt cần thời gian đọc xong địa chỉ trước khi thu hồi
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
