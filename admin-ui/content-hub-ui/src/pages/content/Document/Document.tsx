import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { BsExclamationTriangle } from "react-icons/bs";
import {
  documentApi,
  type UserDocument,
} from "../../../api/content/document.api";
import Toast from "../../../components/common/Toast";
import { readMessage } from "../Portfolio/portfolioForm";
import DocumentList from "./DocumentList";
import DocumentUpload from "./DocumentUpload";
import { formatSize, LIMITS, totalSize } from "./documentFile";
import { SAMPLE_DOCUMENTS } from "./sampleDocuments";
// Dùng chung khung trang, thẻ, nút và danh sách file với trang Portfolio
import "../Portfolio/Portfolio.css";
import "../Portfolio/PortfolioCv.css";
import "./Document.css";

/**
 * Đang chỉ xem giao diện: hiện file mẫu, không gọi server.
 * Đổi thành false khi backend đã có API trong document.api.ts.
 */
const DESIGN_ONLY: boolean = true;

/** Kho tài liệu của người đang đăng nhập. Mỗi thao tác được lưu ngay. */
export default function DocumentPage() {
  const [documents, setDocuments] = useState<UserDocument[] | null>(
    DESIGN_ONLY ? SAMPLE_DOCUMENTS : null,
  );
  const [loadError, setLoadError] = useState("");
  // Server chưa có API này: vẫn hiện trang, nhưng khóa phần upload
  const [unavailable, setUnavailable] = useState(false);
  const [toast, setToast] = useState({ id: 0, message: "", color: "success" });

  // id mới cho mỗi thông báo, để thông báo sau không dùng tiếp đồng hồ của cái trước
  const notify = useCallback(
    (message: string, color: "success" | "danger") =>
      setToast((current) => ({ id: current.id + 1, message, color })),
    [],
  );
  const closeToast = useCallback(
    () => setToast((current) => ({ ...current, message: "" })),
    [],
  );

  const load = useCallback(
    () =>
      documentApi
        .getAll()
        .then(({ data }) => {
          setDocuments(data);
          setUnavailable(false);
        })
        .catch((error: unknown) => {
          if (isAxiosError(error) && error.response?.status === 404) {
            setDocuments([]);
            setUnavailable(true);
            return;
          }
          setLoadError(
            readMessage(error, "Your documents could not be loaded."),
          );
        }),
    [],
  );

  useEffect(() => {
    if (!DESIGN_ONLY) void load();
  }, [load]);

  const showDesignOnly = DESIGN_ONLY
    ? () =>
        setToast((current) => ({
          id: current.id + 1,
          message: "This is a design preview. Nothing was changed.",
          color: "primary",
        }))
    : undefined;

  const change = (update: (items: UserDocument[]) => UserDocument[]) =>
    setDocuments((current) => current && update(current));

  const used = totalSize(documents ?? []);

  const content = () => {
    if (loadError)
      return (
        <div className="pf-card pf-load-error" role="alert">
          <BsExclamationTriangle aria-hidden="true" />
          <h2>Your documents did not load</h2>
          <p>{loadError}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setLoadError("");
              void load();
            }}
          >
            Try again
          </button>
        </div>
      );

    if (!documents)
      return (
        <div className="pf-card placeholder-glow" role="status">
          <span className="visually-hidden">Loading your documents...</span>
          <span className="placeholder pf-bone-title" />
          <span className="placeholder pf-bone-line" />
          <span className="placeholder pf-bone-box" />
        </div>
      );

    return (
      <>
        {unavailable && (
          <div className="pf-notice" role="status">
            <BsExclamationTriangle aria-hidden="true" />
            <p>
              <strong>Documents are not available yet</strong>
              The server does not support this page yet, so files cannot be
              added.
            </p>
            <button
              type="button"
              className="btn pf-soft"
              onClick={() => void load()}
            >
              Try again
            </button>
          </div>
        )}

        <section className="pf-card" aria-labelledby="document-upload-title">
          <header className="pf-card-head">
            <div>
              <h2 id="document-upload-title">Upload</h2>
              <p>Files are saved as soon as they finish uploading.</p>
            </div>
          </header>
          <DocumentUpload
            documents={documents}
            onUploaded={(item) => change((items) => [item, ...items])}
            notify={notify}
            disabled={unavailable}
            onDesignOnly={showDesignOnly}
          />
        </section>

        <section className="pf-card" aria-labelledby="document-list-title">
          <header className="pf-card-head">
            <div>
              <h2 id="document-list-title">Your files</h2>
              <p>Preview, download, rename or delete them.</p>
            </div>
            <span className="pf-cv-count">
              {documents.length} of {LIMITS.count}
            </span>
          </header>
          <DocumentList
            documents={documents}
            onChange={change}
            notify={notify}
            onDesignOnly={showDesignOnly}
          />
        </section>
      </>
    );
  };

  return (
    <div className="pf-page doc-page">
      <header className="pf-header">
        <div className="container">
          <div className="pf-identity">
            <h1>Documents</h1>
            <p>Keep your files in one place and open them anywhere.</p>
          </div>
          {documents && !unavailable && (
            <div className="doc-storage">
              <label htmlFor="document-storage">Storage</label>
              <span>
                {formatSize(used)} of {formatSize(LIMITS.totalSize)}
              </span>
              <meter
                id="document-storage"
                max={LIMITS.totalSize}
                high={LIMITS.totalSize * 0.9}
                value={used}
              />
            </div>
          )}
        </div>
      </header>

      <div className="container pf-body">
        <div className="pf-main">{content()}</div>
      </div>

      <Toast
        key={toast.id}
        showToast={Boolean(toast.message)}
        message={toast.message}
        alertColor={toast.color}
        onClose={closeToast}
      />
    </div>
  );
}
