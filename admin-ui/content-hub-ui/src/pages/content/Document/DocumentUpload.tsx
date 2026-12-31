import { useRef, useState } from "react";
import { BsCloudArrowUp } from "react-icons/bs";
import {
  documentApi,
  type UserDocument,
} from "../../../api/content/document.api";
import { readMessage } from "../Portfolio/portfolioForm";
import { ACCEPT, checkFile, formatSize, LIMITS } from "./documentFile";

interface Props {
  documents: UserDocument[];
  onUploaded: (item: UserDocument) => void;
  notify: (message: string, color: "success" | "danger") => void;
  /** Server chưa nhận file. */
  disabled: boolean;
  /** Có khi đang chỉ xem giao diện: gọi hàm này thay cho thao tác thật. */
  onDesignOnly?: () => void;
}

/** Khung chọn hoặc kéo thả file. Nhiều file được gửi lần lượt từng cái. */
export default function DocumentUpload({
  documents,
  onUploaded,
  notify,
  disabled,
  onDesignOnly,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [current, setCurrent] = useState<{
    name: string;
    index: number;
    count: number;
    percent: number;
  } | null>(null);

  const full = documents.length >= LIMITS.count;
  const locked = disabled || full || current !== null;

  const upload = async (files: File[]) => {
    if (files.length === 0 || locked) return;
    if (onDesignOnly) {
      onDesignOnly();
      return;
    }

    const failed: string[] = [];
    const added: UserDocument[] = [];
    setErrors([]);

    for (const [index, file] of files.entries()) {
      const problem = checkFile(file, [...documents, ...added]);
      if (problem) {
        failed.push(`${file.name}: ${problem}`);
        continue;
      }

      const step = { name: file.name, index: index + 1, count: files.length };
      setCurrent({ ...step, percent: 0 });
      try {
        const { data } = await documentApi.upload(file, ({ loaded, total }) =>
          setCurrent({
            ...step,
            percent: total ? Math.round((loaded / total) * 100) : 0,
          }),
        );
        added.push(data);
        onUploaded(data);
      } catch (error) {
        failed.push(
          `${file.name}: ${readMessage(error, "Could not upload this file. Try again.")}`,
        );
      }
    }

    setCurrent(null);
    setErrors(failed);
    if (inputRef.current) inputRef.current.value = "";
    if (added.length > 0)
      notify(
        added.length === 1 ? "File uploaded" : `${added.length} files uploaded`,
        "success",
      );
  };

  const status = () => {
    if (current)
      return (
        <span>
          <strong>
            {current.count > 1 && `${current.index} of ${current.count}: `}
            Uploading {current.name}
          </strong>
          <progress
            max={100}
            value={current.percent}
            aria-label="Upload progress"
          />
        </span>
      );
    if (disabled)
      return (
        <span>
          <strong>Upload is not available yet</strong>
          You can add files once the server supports it.
        </span>
      );
    if (full)
      return (
        <span>
          <strong>You have {LIMITS.count} files</strong>
          Delete one to upload another.
        </span>
      );
    return (
      <span>
        <strong>Choose files or drop them here</strong>
        PDF, Word, Excel, PowerPoint, JPG, PNG or TXT, up to{" "}
        {formatSize(LIMITS.fileSize)} each
      </span>
    );
  };

  return (
    <>
      <label
        className={dragging ? "pf-drop is-dragging" : "pf-drop"}
        aria-disabled={locked}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void upload([...event.dataTransfer.files]);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          className="visually-hidden"
          multiple
          accept={ACCEPT}
          disabled={locked}
          aria-describedby={errors.length > 0 ? "document-errors" : undefined}
          onChange={(event) => void upload([...(event.target.files ?? [])])}
        />
        <BsCloudArrowUp aria-hidden="true" />
        {status()}
      </label>

      {errors.length > 0 && (
        <ul
          id="document-errors"
          className="pf-error doc-upload-errors"
          role="alert"
        >
          {errors.map((error, index) => (
            <li key={index}>{error}</li>
          ))}
        </ul>
      )}
    </>
  );
}
