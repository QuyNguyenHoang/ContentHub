import { useRef, useState, type ChangeEvent } from "react";
import { BsCamera } from "react-icons/bs";
import { mediaApi } from "../../api/extensions/media.api";
import Avatar from "./Avatar";
import Button from "./Button";
import CropDialog from "./CropDialog";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB = 5;

interface Props {
  name: string;
  value?: string | null;
  onChange: (url: string | null) => void;
  /** Báo cho trang biết để khoá nút lưu khi ảnh chưa tải xong. */
  onBusy: (busy: boolean) => void;
}

export default function AvatarField({ name, value, onChange, onBusy }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState<File | null>(null);

  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // để chọn lại đúng ảnh đó vẫn được
    if (!file) return;
    if (!TYPES.includes(file.type))
      return setError("Choose a JPG, PNG or WebP image.");
    if (file.size > MAX_MB * 1024 * 1024)
      return setError(`Choose an image under ${MAX_MB} MB.`);

    setError("");
    setPicked(file);
  };

  const upload = async (file: File) => {
    setPicked(null);
    setUploading(true);
    onBusy(true);
    try {
      onChange((await mediaApi.uploadMedia(file)).path);
    } catch {
      setError("Could not upload this image. Try again.");
    } finally {
      setUploading(false);
      onBusy(false);
    }
  };

  return (
    <div className="ad-photo">
      <Avatar size="lg" name={name} src={value} />
      <div>
        <div className="ad-actions">
          <Button
            icon={<BsCamera aria-hidden />}
            loading={uploading}
            onClick={() => input.current?.click()}
          >
            {uploading ? "Uploading..." : "Change photo"}
          </Button>
          {value && (
            <Button
              variant="ghost"
              disabled={uploading}
              onClick={() => onChange(null)}
            >
              Remove
            </Button>
          )}
        </div>
        {error ? (
          <small className="is-error" role="alert">
            {error}
          </small>
        ) : (
          <small>JPG, PNG or WebP, up to {MAX_MB} MB.</small>
        )}
        <input
          ref={input}
          type="file"
          hidden
          accept={TYPES.join(",")}
          aria-label="Profile photo"
          onChange={pick}
        />
      </div>
      {picked && (
        <CropDialog
          file={picked}
          onClose={() => setPicked(null)}
          onDone={(file) => void upload(file)}
        />
      )}
    </div>
  );
}
