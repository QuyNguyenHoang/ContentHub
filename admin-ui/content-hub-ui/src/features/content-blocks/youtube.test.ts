import { describe, expect, it } from "vitest";
import { readYoutubeId } from "./youtube";

describe("địa chỉ YouTube", () => {
  it("nhận các dạng hay gặp", () => {
    for (const url of [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10",
      "youtu.be/dQw4w9WgXcQ?si=x",
      "https://m.youtube.com/shorts/dQw4w9WgXcQ",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    ])
      expect(readYoutubeId(url), url).toBe("dQw4w9WgXcQ");
  });

  it("từ chối trang khác và mã lạ", () => {
    for (const url of [
      "https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ",
      "https://evil.com/watch?v=dQw4w9WgXcQ",
      'https://youtube.com/watch?v="onload=x',
      "javascript:alert(1)",
      "",
    ])
      expect(readYoutubeId(url), url).toBeNull();
  });
});
