import { useState } from "react";
import { BsImage } from "react-icons/bs";

interface Props {
  src?: string | null;
  size?: "sm" | "full";
}

/** Ảnh bìa. Thiếu ảnh hoặc ảnh hỏng thì hiện khung trống cùng kích thước. */
export default function Cover({ src, size }: Props) {
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);

  return (
    <span className={`ad-cover ${size ? `is-${size}` : ""}`} aria-hidden>
      {src && src !== brokenSrc ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setBrokenSrc(src)}
        />
      ) : (
        <BsImage />
      )}
    </span>
  );
}
