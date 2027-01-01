import { useState } from "react";
import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import "./Series.css";
import { seriesApi } from "../../../api/content/series.api";
import Button from "../../../components/admin/Button";
import Field from "../../../components/admin/Field";
import Modal from "../../../components/admin/Modal";

interface SeriesRequest {
  name: string;
  description?: string;
  sortOrder?: number;
  seoKeywords?: string;
  seoDescription?: string;
  thumbnail?: string;
  content?: string;
  userId?: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: () => Promise<void>;
  selectedId: string | null;
  series: SeriesRequest;
  setSeries: Dispatch<SetStateAction<SeriesRequest>>;
}

export default function SeriesCreateDrawer({
  visible,
  onClose,
  onSave,
  selectedId,
  series,
  setSeries,
}: Props) {
  const API_URL = import.meta.env.VITE_API_URL;
  const [loading, setLoading] = useState(false);
  const [uploadFailed, setUploadFailed] = useState(false);

  const handleChange = (
    key: keyof SeriesRequest,
    value: string | number | undefined,
  ) => {
    setSeries((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleClose = () => {
    setSeries({
      name: "",
      description: "",
      sortOrder: undefined,
      seoKeywords: "",
      seoDescription: "",
      thumbnail: "",
      content: "",
      userId: "",
    });

    onClose();
  };

  const handleSubmit = async () => {
    if (!series.name.trim()) return;

    try {
      setLoading(true);

      await onSave();

      setTimeout(() => {
        handleClose();
      }, 500);
    } finally {
      setLoading(false);
    }
  };

  const uploadThumbnail = async (file: File | undefined) => {
    if (!file) return;

    try {
      setLoading(true);
      setUploadFailed(false);

      const res = await seriesApi.uploadMedia(file, "thumbnail");

      // lấy path backend trả về
      const path = res.data.path;

      handleChange("thumbnail", path);
    } catch (error) {
      console.error("Upload failed:", error);
      setUploadFailed(true);
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  const textField = (
    key: "name" | "description" | "seoKeywords" | "seoDescription" | "content",
    label: string,
    options: { rows?: number; hint?: string; required?: boolean } = {},
  ) => (
    <Field label={label} hint={options.hint} required={options.required}>
      {(id) => {
        const shared = {
          id,
          className: "ad-input",
          value: series[key] || "",
          disabled: loading,
          required: options.required,
          onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            handleChange(key, e.target.value),
        };
        return options.rows ? (
          <textarea {...shared} rows={options.rows} />
        ) : (
          <input {...shared} data-autofocus={key === "name" || undefined} />
        );
      }}
    </Field>
  );

  return (
    <Modal
      kind="drawer"
      title={selectedId ? "Edit series" : "New series"}
      busy={loading}
      onClose={handleClose}
      onSubmit={(event) => {
        event.preventDefault();
        void handleSubmit();
      }}
      footer={
        <>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            disabled={!series.name}
          >
            {loading
              ? "Saving..."
              : selectedId
                ? "Save changes"
                : "Create series"}
          </Button>
        </>
      }
    >
      <div className="ad-form">
        {textField("name", "Name", { required: true })}
        {textField("description", "Description", { rows: 3 })}
        <Field label="Sort order" hint="Lower numbers come first.">
          {(id) => (
            <input
              id={id}
              type="number"
              className="ad-input"
              value={series.sortOrder ?? ""}
              disabled={loading}
              onChange={(e) =>
                handleChange("sortOrder", Number(e.target.value))
              }
            />
          )}
        </Field>
        <Field label="Thumbnail">
          {(id) => (
            <>
              {series.thumbnail && (
                <img
                  src={`${API_URL}/${series.thumbnail}`}
                  alt="Current thumbnail"
                  className="ad-thumb-preview"
                />
              )}
              <input
                id={id}
                type="file"
                className="ad-input"
                accept="image/*"
                disabled={loading}
                onChange={(e) => void uploadThumbnail(e.target.files?.[0])}
              />
              {uploadFailed && (
                <small className="ad-required" role="alert">
                  Could not upload this image. Try again.
                </small>
              )}
            </>
          )}
        </Field>
        {textField("content", "Content", { rows: 5 })}
        {textField("seoKeywords", "SEO keywords", {
          hint: "Separate words with commas.",
        })}
        {textField("seoDescription", "SEO description", {
          rows: 2,
          hint: "Shown by search engines under the title.",
        })}
      </div>
    </Modal>
  );
}
