const ID = /^[\w-]{11}$/;

/** Mã video trong địa chỉ YouTube, null khi không phải địa chỉ YouTube. */
export const readYoutubeId = (text: string): string | null => {
  let url: URL;
  try {
    url = new URL(
      /^https?:\/\//i.test(text.trim())
        ? text.trim()
        : `https://${text.trim()}`,
    );
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m|music)\./, "");
  const id =
    host === "youtu.be"
      ? url.pathname.slice(1)
      : host === "youtube.com" || host === "youtube-nocookie.com"
        ? (url.searchParams.get("v") ??
          /^\/(?:embed|shorts|live)\/([^/]+)/.exec(url.pathname)?.[1])
        : null;
  return id && ID.test(id) ? id : null;
};

/** Khung phát lấy từ mã đã kiểm tra, nên bài không nhúng được trang nào khác. */
export const createVideoFrame = (id: string) => {
  if (!ID.test(id)) return null;
  const frame = document.createElement("iframe");
  frame.src = `https://www.youtube-nocookie.com/embed/${id}`;
  frame.title = "Video YouTube";
  frame.loading = "lazy";
  frame.allowFullscreen = true;
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.setAttribute(
    "sandbox",
    "allow-scripts allow-same-origin allow-presentation allow-popups",
  );
  return frame;
};
