const WORDS_PER_MINUTE = 200;
const IMAGE_CLASSES = ["img-fluid", "rounded", "mx-auto", "d-block"];

export interface PostHeading {
  id: string;
  text: string;
  isSub: boolean;
}

/** Gắn id cho các tiêu đề để làm mục lục, thêm class cho ảnh và ước lượng thời gian đọc. */
export const readPostContent = (content = "") => {
  const { body } = new DOMParser().parseFromString(content, "text/html");

  const headings: PostHeading[] = [];
  body.querySelectorAll("h1, h2, h3, h4").forEach((heading, index) => {
    const text = heading.textContent?.trim();
    if (!text) return;
    heading.id = `section-${index + 1}`;
    headings.push({ id: heading.id, text, isSub: heading.tagName === "H4" });
  });

  body
    .querySelectorAll("img")
    .forEach((image) => image.classList.add(...IMAGE_CLASSES));

  const words = (body.textContent ?? "").split(/\s+/).filter(Boolean).length;

  return {
    html: body.innerHTML,
    headings,
    minutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
  };
};
