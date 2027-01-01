import { useState } from "react";

interface Props {
  name?: string | null;
  src?: string | null;
  size?: "lg";
}

const initials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => word[0].toUpperCase()).join("") || "?";
};

/** Ảnh đại diện. Thiếu ảnh hoặc ảnh hỏng thì hiện chữ cái đầu của tên. */
export default function Avatar({ name, src, size }: Props) {
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && src !== brokenSrc;

  return (
    <span className={`ad-avatar ${size ? `is-${size}` : ""}`} aria-hidden>
      {showImage ? (
        <img src={src!} alt="" onError={() => setBrokenSrc(src!)} />
      ) : (
        initials(name ?? "")
      )}
    </span>
  );
}
