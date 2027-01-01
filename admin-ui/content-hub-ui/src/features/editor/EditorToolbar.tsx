import type { IconType } from "react-icons";
import {
  BsArrowClockwise,
  BsArrowCounterclockwise,
  BsBlockquoteLeft,
  BsCodeSlash,
  BsImage,
  BsJustify,
  BsLink45Deg,
  BsListOl,
  BsListUl,
  BsSearch,
  BsTextCenter,
  BsTextLeft,
  BsTextRight,
  BsTypeBold,
  BsTypeH2,
  BsTypeH3,
  BsTypeItalic,
  BsTypeStrikethrough,
  BsTypeUnderline,
} from "react-icons/bs";
import {
  useEditorState,
  type ChainedCommands,
  type Editor,
} from "@tiptap/react";

interface Tool {
  label: string;
  icon: IconType;
  isActive?: (editor: Editor) => boolean;
  isDisabled?: (editor: Editor) => boolean;
  run: (chain: ChainedCommands) => ChainedCommands;
}

const TEXT_TOOLS: Tool[] = [
  {
    label: "Đậm",
    icon: BsTypeBold,
    isActive: (editor) => editor.isActive("bold"),
    run: (chain) => chain.toggleBold(),
  },
  {
    label: "Nghiêng",
    icon: BsTypeItalic,
    isActive: (editor) => editor.isActive("italic"),
    run: (chain) => chain.toggleItalic(),
  },
  {
    label: "Gạch chân",
    icon: BsTypeUnderline,
    isActive: (editor) => editor.isActive("underline"),
    run: (chain) => chain.toggleUnderline(),
  },
  {
    label: "Gạch ngang chữ",
    icon: BsTypeStrikethrough,
    isActive: (editor) => editor.isActive("strike"),
    run: (chain) => chain.toggleStrike(),
  },
];

const align = (value: string, label: string, icon: IconType): Tool => ({
  label,
  icon,
  isActive: (editor) => editor.isActive({ textAlign: value }),
  run: (chain) => chain.setTextAlign(value),
});

const GROUPS: { label: string; tools: Tool[] }[] = [
  {
    label: "Hoàn tác",
    tools: [
      {
        label: "Hoàn tác",
        icon: BsArrowCounterclockwise,
        isDisabled: (editor) => !editor.can().undo(),
        run: (chain) => chain.undo(),
      },
      {
        label: "Làm lại",
        icon: BsArrowClockwise,
        isDisabled: (editor) => !editor.can().redo(),
        run: (chain) => chain.redo(),
      },
    ],
  },
  { label: "Kiểu chữ", tools: TEXT_TOOLS },
  {
    label: "Tiêu đề và danh sách",
    tools: [
      {
        label: "Tiêu đề lớn",
        icon: BsTypeH2,
        isActive: (editor) => editor.isActive("heading", { level: 2 }),
        run: (chain) => chain.toggleHeading({ level: 2 }),
      },
      {
        label: "Tiêu đề nhỏ",
        icon: BsTypeH3,
        isActive: (editor) => editor.isActive("heading", { level: 3 }),
        run: (chain) => chain.toggleHeading({ level: 3 }),
      },
      {
        label: "Danh sách",
        icon: BsListUl,
        isActive: (editor) => editor.isActive("bulletList"),
        run: (chain) => chain.toggleBulletList(),
      },
      {
        label: "Danh sách đánh số",
        icon: BsListOl,
        isActive: (editor) => editor.isActive("orderedList"),
        run: (chain) => chain.toggleOrderedList(),
      },
    ],
  },
  {
    label: "Code và trích dẫn",
    tools: [
      {
        label: "Khối code",
        icon: BsCodeSlash,
        isActive: (editor) => editor.isActive("codeBlock"),
        run: (chain) => chain.toggleCodeBlock(),
      },
      {
        label: "Trích dẫn",
        icon: BsBlockquoteLeft,
        isActive: (editor) => editor.isActive("blockquote"),
        run: (chain) => chain.toggleBlockquote(),
      },
    ],
  },
  {
    label: "Căn lề",
    tools: [
      align("left", "Căn trái", BsTextLeft),
      align("center", "Căn giữa", BsTextCenter),
      align("right", "Căn phải", BsTextRight),
      align("justify", "Căn đều", BsJustify),
    ],
  },
];

const TABLE_TOOLS: { label: string; run: Tool["run"] }[] = [
  { label: "Thêm hàng", run: (chain) => chain.addRowAfter() },
  { label: "Thêm cột", run: (chain) => chain.addColumnAfter() },
  { label: "Xóa hàng", run: (chain) => chain.deleteRow() },
  { label: "Xóa cột", run: (chain) => chain.deleteColumn() },
  { label: "Xóa bảng", run: (chain) => chain.deleteTable() },
];

const readTool = (editor: Editor, tool: Tool) => ({
  active: tool.isActive?.(editor) ?? false,
  disabled: tool.isDisabled?.(editor) ?? false,
});

function ToolButtons({ editor, tools }: { editor: Editor; tools: Tool[] }) {
  const states = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      tools.map((tool) => readTool(current, tool)),
  });
  return tools.map((tool, index) => (
    <button
      key={tool.label}
      type="button"
      className={`new-post-tool ${states[index].active ? "is-active" : ""}`}
      title={tool.label}
      aria-label={tool.label}
      aria-pressed={tool.isActive ? states[index].active : undefined}
      disabled={states[index].disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => tool.run(editor.chain().focus()).run()}
    >
      <tool.icon aria-hidden />
    </button>
  ));
}

interface Props {
  editor: Editor;
  onLink: () => void;
}

/** Thanh nhỏ hiện cạnh chữ đang bôi đen. */
export function SelectionTools({ editor, onLink }: Props) {
  return (
    <>
      <ToolButtons editor={editor} tools={TEXT_TOOLS} />
      <button
        type="button"
        className="new-post-tool"
        title="Liên kết"
        aria-label="Liên kết"
        onClick={onLink}
      >
        <BsLink45Deg aria-hidden />
      </button>
    </>
  );
}

interface ToolbarProps extends Props {
  uploading: boolean;
  onPickImage: () => void;
  onFind: () => void;
}

export default function EditorToolbar({
  editor,
  onLink,
  uploading,
  onPickImage,
  onFind,
}: ToolbarProps) {
  const inTable = useEditorState({
    editor,
    selector: ({ editor: current }) => current.isActive("table"),
  });
  return (
    <div className="new-post-toolbar">
      <div className="new-post-tools" role="toolbar" aria-label="Định dạng">
        {GROUPS.map(({ label, tools }) => (
          <div role="group" aria-label={label} key={label}>
            <ToolButtons editor={editor} tools={tools} />
          </div>
        ))}
        <div role="group" aria-label="Chèn và tìm">
          <button
            type="button"
            className="new-post-tool"
            title="Liên kết (Ctrl K)"
            aria-label="Liên kết"
            onClick={onLink}
          >
            <BsLink45Deg aria-hidden />
          </button>
          <button
            type="button"
            className="new-post-tool"
            title="Tải ảnh lên"
            aria-label="Tải ảnh lên"
            disabled={uploading}
            onClick={onPickImage}
          >
            {uploading ? (
              <span className="spinner-border spinner-border-sm text-primary" />
            ) : (
              <BsImage aria-hidden />
            )}
          </button>
          <button
            type="button"
            className="new-post-tool"
            title="Tìm và thay thế (Ctrl F)"
            aria-label="Tìm và thay thế"
            onClick={onFind}
          >
            <BsSearch aria-hidden />
          </button>
        </div>
        {inTable && (
          <div role="group" aria-label="Bảng" className="ed-table-tools">
            {TABLE_TOOLS.map(({ label, run }) => (
              <button
                key={label}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => run(editor.chain().focus()).run()}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
