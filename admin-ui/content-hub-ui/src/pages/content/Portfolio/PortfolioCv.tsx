import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  BsCheckCircleFill,
  BsCloudArrowUp,
  BsDownload,
  BsEye,
  BsFileEarmarkPdf,
  BsFileEarmarkWord,
  BsPencil,
  BsTrash,
} from "react-icons/bs";
import {
  portfolioApi,
  type PortfolioCv as Cv,
} from "../../../api/content/portfolio.api";
import { isAxiosError } from "axios";
import PortfolioDialog from "./PortfolioDialog";
import { readMessage } from "./portfolioForm";
import "./PortfolioCv.css";

const MAX_COUNT = 5;
const MAX_SIZE = 5 * 1024 * 1024;
const PDF = "application/pdf";

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

const splitName = (fileName: string) => {
  const dot = fileName.lastIndexOf(".");
  return [fileName.slice(0, dot), fileName.slice(dot)];
};

interface Props {
  cvs: Cv[];
  onChange: (cvs: Cv[]) => void;
  notify: (message: string, color: "success" | "danger") => void;
  /** Server chưa nhận file. */
  disabled: boolean;
}

/** Quản lý file CV. Mỗi thao tác được lưu ngay, không cần bấm Save. */
export default function PortfolioCv({
  cvs,
  onChange,
  notify,
  disabled,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(
    null,
  );
  const [preview, setPreview] = useState<{ name: string; url: string } | null>(
    null,
  );

  const uploading = progress !== null;
  const full = cvs.length >= MAX_COUNT;

  // Giải phóng file xem trước khi đóng hoặc rời trang
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview.url);
  }, [preview]);

  const reload = async () => {
    const res = await portfolioApi.get();
    onChange(res.data.cvs);
  };

  /** Thao tác đã xong trên server. Tải lại danh sách hỏng thì không được báo là thao tác hỏng. */
  const finish = async (message: string) => {
    try {
      await reload();
      notify(message, "success");
    } catch {
      notify(
        `${message}, but the list could not be refreshed. Reload the page.`,
        "danger",
      );
    }
  };

  const upload = async (file: File | undefined) => {
    if (!file || uploading || full || disabled) return;
    setError("");

    if (!/\.(pdf|docx)$/i.test(file.name)) {
      setError("Choose a PDF or DOCX file.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError(
        `This file is ${formatSize(file.size)}. The largest size allowed is 5 MB.`,
      );
      return;
    }

    try {
      setProgress(0);
      await portfolioApi.uploadCv(file, ({ loaded, total }) =>
        setProgress(total ? Math.round((loaded / total) * 100) : 0),
      );
      await finish("CV uploaded");
    } catch (err) {
      setError(readMessage(err, "Could not upload this file. Try again."));
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  /** Chạy một thao tác trên CV rồi tải lại danh sách. */
  const run = async (
    id: string,
    action: () => Promise<unknown>,
    done: string,
  ) => {
    try {
      setBusyId(id);
      await action();
      await finish(done);
      setDeletingId(null);
      setRenaming(null);
    } catch (err) {
      notify(readMessage(err, "Something went wrong. Try again."), "danger");
      // CV có thể đã bị xóa ở tab khác
      if (isAxiosError(err) && err.response?.status === 404)
        void reload().catch(() => {});
    } finally {
      setBusyId(null);
    }
  };

  const openFile = async (cv: Cv, action: "preview" | "download") => {
    try {
      setBusyId(cv.id);
      const res = await portfolioApi.getCvFile(cv.id);
      const url = URL.createObjectURL(
        new Blob([res.data], { type: cv.contentType }),
      );
      if (action === "preview") {
        setPreview({ name: cv.fileName, url });
        return;
      }
      const link = document.createElement("a");
      link.href = url;
      link.download = cv.fileName;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      notify(readMessage(err, "Could not open this file."), "danger");
    } finally {
      setBusyId(null);
    }
  };

  const submitRename = (event: FormEvent) => {
    event.preventDefault();
    if (!renaming?.name.trim()) return;
    const { id, name } = renaming;
    void run(id, () => portfolioApi.renameCv(id, name.trim()), "CV renamed");
  };

  return (
    <section id="cv" className="pf-card" aria-labelledby="cv-title">
      <header className="pf-card-head">
        <div>
          <h2 id="cv-title">CV files</h2>
          <p>
            Only you can open these files. Changes here are saved right away.
          </p>
        </div>
        <span className="pf-cv-count">
          {cvs.length} of {MAX_COUNT}
        </span>
      </header>

      <label
        className={dragging ? "pf-drop is-dragging" : "pf-drop"}
        aria-disabled={full || uploading || disabled}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const { files } = event.dataTransfer;
          if (files.length > 1) setError("Drop one file at a time.");
          else void upload(files[0]);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          className="visually-hidden"
          accept=".pdf,.docx"
          disabled={full || uploading || disabled}
          aria-describedby={error ? "cv-error" : undefined}
          onChange={(event) => void upload(event.target.files?.[0])}
        />
        <BsCloudArrowUp aria-hidden="true" />
        {uploading ? (
          <span>
            <strong>Uploading {progress}%</strong>
            <progress max={100} value={progress} aria-label="Upload progress" />
          </span>
        ) : disabled ? (
          <span>
            <strong>Upload is not available yet</strong>
            PDF or DOCX, up to 5 MB
          </span>
        ) : full ? (
          <span>
            <strong>You have {MAX_COUNT} CVs</strong>
            Delete one to upload another.
          </span>
        ) : (
          <span>
            <strong>Choose a CV or drop it here</strong>
            PDF or DOCX, up to 5 MB
          </span>
        )}
      </label>
      {error && (
        <p id="cv-error" className="pf-error" role="alert">
          {error}
        </p>
      )}

      {cvs.length > 0 && (
        <ul className="pf-cvs">
          {cvs.map((cv) => {
            const [name, extension] = splitName(cv.fileName);
            const isPdf = cv.contentType === PDF;
            const busy = busyId === cv.id;

            return (
              <li
                key={cv.id}
                className={cv.isPrimary ? "is-main" : undefined}
                aria-busy={busy}
              >
                <span className={isPdf ? "pf-cv-icon is-pdf" : "pf-cv-icon"}>
                  {isPdf ? (
                    <BsFileEarmarkPdf aria-hidden="true" />
                  ) : (
                    <BsFileEarmarkWord aria-hidden="true" />
                  )}
                </span>

                {renaming?.id === cv.id ? (
                  <form className="pf-cv-rename" onSubmit={submitRename}>
                    <div className="input-group">
                      <input
                        className="form-control"
                        aria-label="New name"
                        autoFocus
                        maxLength={180}
                        value={renaming.name}
                        onChange={(event) =>
                          setRenaming({ id: cv.id, name: event.target.value })
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Escape") setRenaming(null);
                        }}
                      />
                      <span className="input-group-text">{extension}</span>
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={busy || !renaming.name.trim()}
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      className="btn pf-soft"
                      onClick={() => setRenaming(null)}
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div className="pf-cv-info">
                    <strong>{cv.fileName}</strong>
                    <small>
                      {formatSize(cv.size)}, uploaded{" "}
                      {dateFormatter.format(new Date(cv.dateCreated))}
                    </small>
                    {cv.isPrimary ? (
                      <span className="pf-cv-main">
                        <BsCheckCircleFill aria-hidden="true" />
                        Main CV
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="pf-link"
                        disabled={busy}
                        onClick={() =>
                          void run(
                            cv.id,
                            () => portfolioApi.setPrimaryCv(cv.id),
                            "Main CV changed",
                          )
                        }
                      >
                        Make main CV
                      </button>
                    )}
                  </div>
                )}

                {deletingId === cv.id ? (
                  <div className="pf-cv-confirm" role="group">
                    <span>Delete this CV?</span>
                    <button
                      type="button"
                      className="btn btn-danger"
                      autoFocus
                      disabled={busy}
                      onClick={() =>
                        void run(
                          cv.id,
                          () => portfolioApi.deleteCv(cv.id),
                          "CV deleted",
                        )
                      }
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      className="btn pf-soft"
                      onClick={() => setDeletingId(null)}
                    >
                      Keep
                    </button>
                  </div>
                ) : (
                  renaming?.id !== cv.id && (
                    <div className="pf-cv-actions">
                      {isPdf && (
                        <button
                          type="button"
                          className="pf-icon"
                          title="Preview"
                          aria-label={`Preview ${name}`}
                          disabled={busy}
                          onClick={() => void openFile(cv, "preview")}
                        >
                          <BsEye aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        className="pf-icon"
                        title="Download"
                        aria-label={`Download ${name}`}
                        disabled={busy}
                        onClick={() => void openFile(cv, "download")}
                      >
                        <BsDownload aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="pf-icon"
                        title="Rename"
                        aria-label={`Rename ${name}`}
                        disabled={busy}
                        onClick={() => {
                          setDeletingId(null);
                          setRenaming({ id: cv.id, name });
                        }}
                      >
                        <BsPencil aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="pf-icon pf-icon-danger"
                        title="Delete"
                        aria-label={`Delete ${name}`}
                        disabled={busy}
                        onClick={() => setDeletingId(cv.id)}
                      >
                        <BsTrash aria-hidden="true" />
                      </button>
                    </div>
                  )
                )}
              </li>
            );
          })}
        </ul>
      )}

      {preview && (
        <PortfolioDialog title={preview.name} onClose={() => setPreview(null)}>
          <iframe
            className="pf-cv-frame"
            src={preview.url}
            title={preview.name}
          />
        </PortfolioDialog>
      )}
    </section>
  );
}
