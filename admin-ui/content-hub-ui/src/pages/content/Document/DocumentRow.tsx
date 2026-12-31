import { useState, type FormEvent } from "react";
import { BsDownload, BsEye, BsPencil, BsTrash } from "react-icons/bs";
import type { UserDocument } from "../../../api/content/document.api";
import {
  canPreview,
  formatDate,
  formatSize,
  kindOf,
  KINDS,
  splitName,
} from "./documentFile";

interface Props {
  item: UserDocument;
  onOpen: (action: "preview" | "download") => Promise<void>;
  /** Trả về true khi server đã đổi tên xong. */
  onRename: (name: string) => Promise<boolean>;
  onDelete: () => Promise<void>;
}

export default function DocumentRow({
  item,
  onOpen,
  onRename,
  onDelete,
}: Props) {
  const [mode, setMode] = useState<"view" | "rename" | "delete">("view");
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState(false);

  const [name, extension] = splitName(item.fileName);
  const kind = kindOf(item);
  const { icon: Icon, label } = KINDS[kind];

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    await action();
    setBusy(false);
  };

  const submitRename = (event: FormEvent) => {
    event.preventDefault();
    const next = newName.trim();
    if (!next || busy) return;
    if (next === name) {
      setMode("view");
      return;
    }
    void run(async () => {
      if (await onRename(next)) setMode("view");
    });
  };

  return (
    <li aria-busy={busy}>
      <span className={`pf-cv-icon doc-icon is-${kind}`}>
        <Icon aria-hidden="true" />
      </span>

      {mode === "rename" ? (
        <form className="pf-cv-rename" onSubmit={submitRename}>
          <div className="input-group">
            <input
              className="form-control"
              aria-label="New name"
              autoFocus
              maxLength={180}
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setMode("view");
              }}
            />
            <span className="input-group-text">{extension}</span>
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={busy || !newName.trim()}
          >
            Rename
          </button>
          <button
            type="button"
            className="btn pf-soft"
            onClick={() => setMode("view")}
          >
            Cancel
          </button>
        </form>
      ) : (
        <div className="pf-cv-info">
          <strong>{item.fileName}</strong>
          <small>
            {label}, {formatSize(item.size)}, uploaded{" "}
            {formatDate(item.dateCreated)}
          </small>
        </div>
      )}

      {mode === "delete" && (
        <div className="pf-cv-confirm" role="group">
          <span>Delete this file?</span>
          <button
            type="button"
            className="btn btn-danger"
            autoFocus
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await onDelete();
                setMode("view");
              })
            }
          >
            Delete
          </button>
          <button
            type="button"
            className="btn pf-soft"
            disabled={busy}
            onClick={() => setMode("view")}
          >
            Keep
          </button>
        </div>
      )}

      {mode === "view" && (
        <div className="pf-cv-actions">
          {canPreview(kind) && (
            <button
              type="button"
              className="pf-icon"
              title="Preview"
              aria-label={`Preview ${item.fileName}`}
              disabled={busy}
              onClick={() => void run(() => onOpen("preview"))}
            >
              <BsEye aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            className="pf-icon"
            title="Download"
            aria-label={`Download ${item.fileName}`}
            disabled={busy}
            onClick={() => void run(() => onOpen("download"))}
          >
            <BsDownload aria-hidden="true" />
          </button>
          <button
            type="button"
            className="pf-icon"
            title="Rename"
            aria-label={`Rename ${item.fileName}`}
            disabled={busy}
            onClick={() => {
              setNewName(name);
              setMode("rename");
            }}
          >
            <BsPencil aria-hidden="true" />
          </button>
          <button
            type="button"
            className="pf-icon pf-icon-danger"
            title="Delete"
            aria-label={`Delete ${item.fileName}`}
            disabled={busy}
            onClick={() => setMode("delete")}
          >
            <BsTrash aria-hidden="true" />
          </button>
        </div>
      )}
    </li>
  );
}
