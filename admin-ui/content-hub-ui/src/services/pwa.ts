/** Chỉ bật ở bản phát hành, khi phát triển sẽ làm trang hiện nội dung cũ. */
export const startPwa = () => {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
      console.error("Service worker failed:", error);
    });
    // Các file tải trước khi service worker chạy chưa được giữ, gửi danh sách cho nó
    void navigator.serviceWorker.ready.then(({ active }) =>
      active?.postMessage({
        keep: performance
          .getEntriesByType("resource")
          .map(({ name }) => name)
          .filter((name) => name.startsWith(`${location.origin}/assets/`)),
      }),
    );
  });
};
