import { useRef, useState, type ReactNode } from "react";
import { BsUpload } from "react-icons/bs";
import Button from "../admin/Button";
import "./ui.css";

interface Props {
  accept: string;
  multiple?: boolean;
  title: string;
  hint: string;
  button: string;
  icon?: ReactNode;
  onFiles: (files: File[]) => void;
}

/** Vùng chọn hoặc thả file. Trang tự kiểm tra loại và dung lượng. */
export default function FileDrop({
  accept,
  multiple,
  title,
  hint,
  button,
  icon,
  onFiles,
}: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <section
      className="ui-drop"
      data-over={over || undefined}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        const files = [...event.dataTransfer.files];
        if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1));
      }}
    >
      {icon ?? <BsUpload aria-hidden />}
      <strong>{title}</strong>
      <p>{hint}</p>
      <Button variant="primary" onClick={() => input.current?.click()}>
        {button}
      </Button>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = "";
          if (files.length > 0) onFiles(files);
        }}
      />
    </section>
  );
}
