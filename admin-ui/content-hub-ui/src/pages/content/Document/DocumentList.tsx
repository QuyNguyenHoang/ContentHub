import { useEffect, useState } from "react";
import { BsFolder2Open, BsSearch } from "react-icons/bs";
import {
  documentApi,
  type UserDocument,
} from "../../../api/content/document.api";
import PortfolioDialog from "../Portfolio/PortfolioDialog";
import { readMessage } from "../Portfolio/portfolioForm";
import DocumentRow from "./DocumentRow";
import {
  filterDocuments,
  kindOf,
  KINDS,
  SORTS,
  splitName,
  type DocumentKind,
  type DocumentSort,
} from "./documentFile";

interface Props {
  documents: UserDocument[];
  onChange: (update: (items: UserDocument[]) => UserDocument[]) => void;
  notify: (message: string, color: "success" | "danger") => void;
  /** Có khi đang chỉ xem giao diện: gọi hàm này thay cho thao tác thật. */
  onDesignOnly?: () => void;
}

/** Danh sách file, có tìm kiếm, lọc theo loại và sắp xếp. */
export default function DocumentList({
  documents,
  onChange,
  notify,
  onDesignOnly,
}: Props) {
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState<DocumentKind | "">("");
  const [sort, setSort] = useState<DocumentSort>("newest");
  const [preview, setPreview] = useState<{
    name: string;
    url: string;
    isImage: boolean;
  } | null>(null);

  // Giải phóng file xem trước khi đóng hoặc rời trang
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview.url);
  }, [preview]);

  const openFile = async (
    item: UserDocument,
    action: "preview" | "download",
  ) => {
    if (onDesignOnly) return onDesignOnly();
    try {
      const { data } = await documentApi.getFile(item.id);
      const itemKind = kindOf(item);
      // Ghi rõ bảng mã để tiếng Việt trong file chữ không bị lỗi
      const type =
        itemKind === "text" ? "text/plain;charset=utf-8" : item.contentType;
      const url = URL.createObjectURL(new Blob([data], { type }));

      if (action === "preview") {
        setPreview({ name: item.fileName, url, isImage: itemKind === "image" });
        return;
      }
      const link = document.createElement("a");
      link.href = url;
      link.download = item.fileName;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      notify(readMessage(error, "Could not open this file."), "danger");
    }
  };

  const rename = async (item: UserDocument, name: string) => {
    if (onDesignOnly) {
      onDesignOnly();
      return true;
    }
    try {
      await documentApi.rename(item.id, name);
      const fileName = name + splitName(item.fileName)[1];
      onChange((items) =>
        items.map((other) =>
          other.id === item.id ? { ...other, fileName } : other,
        ),
      );
      notify("File renamed", "success");
      return true;
    } catch (error) {
      notify(readMessage(error, "Could not rename this file."), "danger");
      return false;
    }
  };

  const remove = async (item: UserDocument) => {
    if (onDesignOnly) return onDesignOnly();
    try {
      await documentApi.delete(item.id);
      onChange((items) => items.filter((other) => other.id !== item.id));
      notify("File deleted", "success");
    } catch (error) {
      notify(readMessage(error, "Could not delete this file."), "danger");
    }
  };

  if (documents.length === 0)
    return (
      <div className="pf-empty">
        <BsFolder2Open aria-hidden="true" />
        <strong>No files yet</strong>
        <p>Files you upload will appear here.</p>
      </div>
    );

  const visible = filterDocuments(documents, search, kind, sort);

  return (
    <>
      <div className="doc-toolbar" role="search">
        <div className="pf-field">
          <label htmlFor="document-search">Search</label>
          <div className="pf-input has-icon">
            <BsSearch aria-hidden="true" />
            <input
              id="document-search"
              type="search"
              className="form-control"
              placeholder="File name"
              autoComplete="off"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>
        <div className="pf-field">
          <label htmlFor="document-kind">Type</label>
          <select
            id="document-kind"
            className="form-select"
            value={kind}
            onChange={(event) =>
              setKind(event.target.value as DocumentKind | "")
            }
          >
            <option value="">All types</option>
            {Object.entries(KINDS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="pf-field">
          <label htmlFor="document-sort">Sort by</label>
          <select
            id="document-sort"
            className="form-select"
            value={sort}
            onChange={(event) => setSort(event.target.value as DocumentSort)}
          >
            {Object.entries(SORTS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="visually-hidden" role="status">
        {visible.length} of {documents.length} files shown
      </p>

      {visible.length === 0 ? (
        <div className="pf-empty">
          <BsSearch aria-hidden="true" />
          <strong>No matching files</strong>
          <p>Try another name or file type.</p>
          <button
            type="button"
            className="btn pf-soft"
            onClick={() => {
              setSearch("");
              setKind("");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="pf-cvs">
          {visible.map((item) => (
            <DocumentRow
              key={item.id}
              item={item}
              onOpen={(action) => openFile(item, action)}
              onRename={(name) => rename(item, name)}
              onDelete={() => remove(item)}
            />
          ))}
        </ul>
      )}

      {preview && (
        <PortfolioDialog title={preview.name} onClose={() => setPreview(null)}>
          {preview.isImage ? (
            <img className="doc-image" src={preview.url} alt={preview.name} />
          ) : (
            <iframe
              className="pf-cv-frame"
              src={preview.url}
              title={preview.name}
            />
          )}
        </PortfolioDialog>
      )}
    </>
  );
}
