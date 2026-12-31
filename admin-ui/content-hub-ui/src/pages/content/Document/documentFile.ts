import type { IconType } from "react-icons";
import {
  BsFileEarmarkExcel,
  BsFileEarmarkImage,
  BsFileEarmarkPdf,
  BsFileEarmarkSlides,
  BsFileEarmarkText,
  BsFileEarmarkWord,
} from "react-icons/bs";
import type { UserDocument } from "../../../api/content/document.api";

const MB = 1024 * 1024;

export const LIMITS = {
  count: 50,
  fileSize: 10 * MB,
  totalSize: 50 * MB,
};

export type DocumentKind =
  | "pdf"
  | "word"
  | "excel"
  | "slides"
  | "image"
  | "text";

export const KINDS: Record<
  DocumentKind,
  { label: string; icon: IconType; extensions: string[] }
> = {
  pdf: { label: "PDF", icon: BsFileEarmarkPdf, extensions: ["pdf"] },
  word: { label: "Word", icon: BsFileEarmarkWord, extensions: ["docx"] },
  excel: { label: "Excel", icon: BsFileEarmarkExcel, extensions: ["xlsx"] },
  slides: {
    label: "PowerPoint",
    icon: BsFileEarmarkSlides,
    extensions: ["pptx"],
  },
  image: {
    label: "Image",
    icon: BsFileEarmarkImage,
    extensions: ["png", "jpg", "jpeg"],
  },
  text: { label: "Text", icon: BsFileEarmarkText, extensions: ["txt"] },
};

export const ACCEPT = Object.values(KINDS)
  .flatMap(({ extensions }) => extensions.map((item) => `.${item}`))
  .join(",");

/** "Bao cao.pdf" thành ["Bao cao", ".pdf"]. */
export const splitName = (fileName: string) => {
  const dot = fileName.lastIndexOf(".");
  return dot < 0
    ? [fileName, ""]
    : [fileName.slice(0, dot), fileName.slice(dot)];
};

const findKind = (fileName: string) => {
  const extension = splitName(fileName)[1].slice(1).toLowerCase();
  return (Object.keys(KINDS) as DocumentKind[]).find((kind) =>
    KINDS[kind].extensions.includes(extension),
  );
};

export const kindOf = (item: UserDocument) => findKind(item.fileName) ?? "text";

/** Những loại trình duyệt tự mở được. */
export const canPreview = (kind: DocumentKind) =>
  kind === "pdf" || kind === "image" || kind === "text";

export const formatSize = (bytes: number) => {
  if (bytes === 0) return "0 KB";
  return bytes < MB
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / MB).toFixed(1).replace(/\.0$/, "")} MB`;
};

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export const formatDate = (value: string) =>
  dateFormatter.format(new Date(value));

export const totalSize = (items: UserDocument[]) =>
  items.reduce((sum, item) => sum + item.size, 0);

/** Lý do không nhận file này, hoặc chuỗi trống khi file hợp lệ. */
export const checkFile = (file: File, items: UserDocument[]) => {
  if (!findKind(file.name)) return "this file type is not supported.";
  if (file.size === 0) return "the file is empty.";
  if (file.size > LIMITS.fileSize)
    return `the file is ${formatSize(file.size)}, the limit is ${formatSize(LIMITS.fileSize)}.`;
  if (items.length >= LIMITS.count)
    return `you already have ${LIMITS.count} files.`;
  if (totalSize(items) + file.size > LIMITS.totalSize)
    return "there is not enough storage left.";
  return "";
};

/* ---------- Tìm, lọc và sắp xếp ---------- */

/** Bỏ dấu để gõ "bao cao" vẫn tìm ra "Báo cáo". */
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase();

export type DocumentSort = "newest" | "oldest" | "name" | "size";

export const SORTS: Record<
  DocumentSort,
  { label: string; compare: (a: UserDocument, b: UserDocument) => number }
> = {
  newest: {
    label: "Newest first",
    compare: (a, b) => Date.parse(b.dateCreated) - Date.parse(a.dateCreated),
  },
  oldest: {
    label: "Oldest first",
    compare: (a, b) => Date.parse(a.dateCreated) - Date.parse(b.dateCreated),
  },
  name: {
    label: "Name",
    compare: (a, b) =>
      a.fileName.localeCompare(b.fileName, "vi", { numeric: true }),
  },
  size: { label: "Largest first", compare: (a, b) => b.size - a.size },
};

export const filterDocuments = (
  items: UserDocument[],
  search: string,
  kind: DocumentKind | "",
  sort: DocumentSort,
) => {
  const words = normalize(search).split(/\s+/).filter(Boolean);
  return items
    .filter((item) => {
      const name = normalize(item.fileName);
      return (
        (!kind || kindOf(item) === kind) &&
        words.every((word) => name.includes(word))
      );
    })
    .sort(SORTS[sort].compare);
};
