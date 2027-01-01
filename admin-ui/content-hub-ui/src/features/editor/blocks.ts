import type { IconType } from "react-icons";
import {
  BsAsterisk,
  BsBlockquoteLeft,
  BsCalculator,
  BsCardChecklist,
  BsChevronBarExpand,
  BsCodeSlash,
  BsHr,
  BsImage,
  BsInfoSquare,
  BsListOl,
  BsListUl,
  BsTable,
  BsTypeH2,
  BsTypeH3,
  BsYoutube,
} from "react-icons/bs";
import type { ChainedCommands, Editor } from "@tiptap/react";

export interface Block {
  key: string;
  label: string;
  hint: string;
  /** Từ khóa phụ, để gõ "/todo" hay "/bảng" đều ra. */
  words: string;
  icon: IconType;
  /** Không có nghĩa là phải hỏi thêm: chọn file, nhập địa chỉ hoặc công thức. */
  add?: (chain: ChainedCommands) => ChainedCommands;
}

export const BLOCKS: Block[] = [
  {
    key: "h2",
    label: "Tiêu đề lớn",
    hint: "Mở một phần mới",
    words: "heading h2 tieu de",
    icon: BsTypeH2,
    add: (chain) => chain.setHeading({ level: 2 }),
  },
  {
    key: "h3",
    label: "Tiêu đề nhỏ",
    hint: "Mục con của một phần",
    words: "heading h3 tieu de",
    icon: BsTypeH3,
    add: (chain) => chain.setHeading({ level: 3 }),
  },
  {
    key: "bullet",
    label: "Danh sách",
    hint: "Các ý không cần thứ tự",
    words: "bullet list gach dau dong",
    icon: BsListUl,
    add: (chain) => chain.toggleBulletList(),
  },
  {
    key: "ordered",
    label: "Danh sách đánh số",
    hint: "Các bước theo thứ tự",
    words: "number ordered list so",
    icon: BsListOl,
    add: (chain) => chain.toggleOrderedList(),
  },
  {
    key: "task",
    label: "Việc cần làm",
    hint: "Danh sách có ô đánh dấu",
    words: "todo task checkbox",
    icon: BsCardChecklist,
    add: (chain) => chain.toggleTaskList(),
  },
  {
    key: "quote",
    label: "Trích dẫn",
    hint: "Lời của người khác",
    words: "quote blockquote",
    icon: BsBlockquoteLeft,
    add: (chain) => chain.toggleBlockquote(),
  },
  {
    key: "code",
    label: "Khối code",
    hint: "Giữ nguyên khoảng trắng",
    words: "code pre lap trinh",
    icon: BsCodeSlash,
    add: (chain) => chain.setCodeBlock(),
  },
  {
    key: "callout",
    label: "Hộp lưu ý",
    hint: "Nhấn mạnh điều quan trọng",
    words: "note callout warning chu y",
    icon: BsInfoSquare,
    add: (chain) => chain.wrapIn("callout"),
  },
  {
    key: "details",
    label: "Khối thu gọn",
    hint: "Người đọc bấm để mở",
    words: "details toggle collapse an hien",
    icon: BsChevronBarExpand,
    add: (chain) => chain.setDetails(),
  },
  {
    key: "table",
    label: "Bảng",
    hint: "3 cột, 3 hàng",
    words: "table bang cot hang",
    icon: BsTable,
    add: (chain) =>
      chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }),
  },
  {
    key: "image",
    label: "Ảnh",
    hint: "Tải ảnh từ máy",
    words: "image picture photo hinh",
    icon: BsImage,
  },
  {
    key: "video",
    label: "Video YouTube",
    hint: "Dán địa chỉ video",
    words: "youtube video phim nhung embed",
    icon: BsYoutube,
  },
  {
    key: "math",
    label: "Công thức",
    hint: "Viết bằng LaTeX",
    words: "math latex toan cong thuc",
    icon: BsCalculator,
  },
  {
    key: "footnote",
    label: "Chú thích cuối trang",
    hint: "Đánh số, gom xuống cuối bài",
    words: "footnote chu thich nguon ghi chu",
    icon: BsAsterisk,
  },
  {
    key: "line",
    label: "Đường kẻ",
    hint: "Ngăn cách hai phần",
    words: "divider hr line",
    icon: BsHr,
    add: (chain) => chain.setHorizontalRule(),
  },
];

/** Chữ sau dấu "/" ngay trước con trỏ, null khi không phải đang gọi menu. */
export const readSlash = (editor: Editor) => {
  const { empty, $from } = editor.state.selection;
  const { parent, parentOffset } = $from;
  if (!empty || !parent.isTextblock || parent.type.name === "codeBlock")
    return null;
  const text = parent.textBetween(0, parentOffset, "\n", "\ufffc");
  // Dấu "/" ở giữa chữ như "và/hoặc" hay trong địa chỉ web thì bỏ qua
  const match = /(?:^|\s)\/([\p{L}\p{M}\d]*)$/u.exec(text);
  return match && { query: match[1], from: $from.pos - match[1].length - 1 };
};
