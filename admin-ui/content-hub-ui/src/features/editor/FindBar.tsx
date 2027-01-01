import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { BsChevronDown, BsChevronUp, BsXLg } from "react-icons/bs";
import { useEditorState, type Editor } from "@tiptap/react";
import Button, { IconButton } from "../../components/admin/Button";
import {
  readSearch,
  replaceAll,
  replaceOne,
  setSearch,
  stepSearch,
} from "./search";

interface Props {
  editor: Editor;
  onClose: () => void;
  onReplaced: (count: number) => void;
}

export default function FindBar({ editor, onClose, onReplaced }: Props) {
  const [query, setQuery] = useState("");
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { active, total } = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const search = readSearch(current);
      return { active: search.active, total: search.ranges.length };
    },
  });

  useEffect(() => {
    input.current?.focus();
    return () => {
      // Đóng thanh tìm thì bỏ hết phần tô sáng
      if (!editor.isDestroyed) setSearch(editor, "");
    };
  }, [editor]);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      stepSearch(editor, event.shiftKey ? -1 : 1);
    }
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      editor.commands.focus();
    }
  };

  return (
    <div className="ed-find" role="search" aria-label="Tìm và thay thế">
      <input
        ref={input}
        className="ad-input"
        aria-label="Tìm"
        placeholder="Tìm trong bài"
        value={query}
        onKeyDown={onKeyDown}
        onChange={(event) => {
          setQuery(event.target.value);
          setSearch(editor, event.target.value);
        }}
      />
      <span role="status">
        {query && (total > 0 ? `${active + 1}/${total}` : "Không có")}
      </span>
      <IconButton
        label="Kết quả trước"
        disabled={total === 0}
        onClick={() => stepSearch(editor, -1)}
      >
        <BsChevronUp />
      </IconButton>
      <IconButton
        label="Kết quả sau"
        disabled={total === 0}
        onClick={() => stepSearch(editor, 1)}
      >
        <BsChevronDown />
      </IconButton>
      <input
        className="ad-input"
        aria-label="Thay bằng"
        placeholder="Thay bằng"
        value={text}
        onKeyDown={onKeyDown}
        onChange={(event) => setText(event.target.value)}
      />
      <Button disabled={total === 0} onClick={() => replaceOne(editor, text)}>
        Thay
      </Button>
      <Button
        disabled={total === 0}
        onClick={() => onReplaced(replaceAll(editor, text))}
      >
        Thay hết
      </Button>
      <IconButton label="Đóng thanh tìm" onClick={onClose}>
        <BsXLg />
      </IconButton>
    </div>
  );
}
