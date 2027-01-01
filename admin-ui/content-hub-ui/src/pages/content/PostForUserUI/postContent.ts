import DOMPurify from "dompurify";
import { createVideoFrame } from "../../../features/content-blocks/youtube";

const WORDS_PER_MINUTE = 200;
const IMAGE_CLASSES = ["img-fluid", "rounded", "mx-auto", "d-block"];

export interface PostHeading {
  id: string;
  text: string;
  isSub: boolean;
}

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

const readingMinutes = (words: number) =>
  Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));

/** Chữ thuần, số từ, số ảnh và thời gian đọc của bài, dùng ở trang quản trị. */
export const summarizePost = (content = "") => {
  // Thêm dấu cách sau mỗi khối, nếu không chữ của hai đoạn sẽ dính vào nhau
  const spaced = content.replace(
    /<\/(p|h\d|li|div|blockquote|pre)>|<br/gi,
    " $&",
  );
  const { body } = new DOMParser().parseFromString(spaced, "text/html");
  const text = (body.textContent ?? "").replace(/\s+/g, " ").trim();
  const words = countWords(text);

  return {
    text,
    words,
    images: body.querySelectorAll("img").length,
    minutes: readingMinutes(words),
  };
};

/** Gắn id cho các tiêu đề để làm mục lục, thêm class cho ảnh và ước lượng thời gian đọc. */
export const readPostContent = (content = "") => {
  // Bài do người dùng viết: bỏ script và thuộc tính nguy hiểm trước khi hiện
  const { body } = new DOMParser().parseFromString(
    DOMPurify.sanitize(content),
    "text/html",
  );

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

  body.querySelectorAll<HTMLElement>("[data-youtube]").forEach((box) => {
    const frame = createVideoFrame(box.dataset.youtube ?? "");
    if (frame) box.replaceWith(frame);
  });

  const notes = [...body.querySelectorAll<HTMLElement>("sup[data-note]")];
  if (notes.length > 0) {
    const list = document.createElement("ol");
    notes.forEach((mark, index) => {
      const number = index + 1;
      const link = document.createElement("a");
      link.id = `note-ref-${number}`;
      link.href = `#note-${number}`;
      link.ariaLabel = `Chú thích ${number}`;
      link.textContent = String(number);
      mark.replaceChildren(link);
      const item = document.createElement("li");
      item.id = `note-${number}`;
      const back = document.createElement("a");
      back.href = `#note-ref-${number}`;
      back.ariaLabel = "Về chỗ đang đọc";
      back.textContent = "\u21a9\ufe0e";
      item.append(`${mark.dataset.note ?? ""} `, back);
      list.append(item);
    });
    const box = document.createElement("section");
    box.className = "post-footnotes";
    box.ariaLabel = "Chú thích";
    box.append(list);
    body.append(box);
  }

  // Khung code có số dòng và nút sao chép, nút được bắt sự kiện ở trang đọc
  body.querySelectorAll("pre").forEach((pre) => {
    const code = (pre.textContent ?? "").replace(/\n$/, "");
    const box = document.createElement("div");
    box.className = "post-code";
    const lines = document.createElement("span");
    lines.className = "post-code-lines";
    lines.ariaHidden = "true";
    lines.textContent = code
      .split("\n")
      .map((_, index) => index + 1)
      .join("\n");
    const copy = document.createElement("button");
    copy.type = "button";
    copy.dataset.copy = "";
    copy.textContent = "Sao chép";
    pre.replaceWith(box);
    box.append(lines, pre, copy);
  });

  return {
    html: body.innerHTML,
    text: (body.textContent ?? "").replace(/Sao chép/g, ""),
    headings,
    minutes: readingMinutes(countWords(body.textContent ?? "")),
  };
};
