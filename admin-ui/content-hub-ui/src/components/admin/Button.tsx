import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "danger" | "ghost";
  icon?: ReactNode;
  loading?: boolean;
}

export default function Button({
  variant,
  icon,
  loading = false,
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      className={`ad-btn ${variant ? `is-${variant}` : ""}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? <span className="ad-spin" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  tone?: "success" | "danger";
  children: ReactNode;
}

/** Nút chỉ có biểu tượng: luôn kèm tên cho trình đọc màn hình và chú thích khi rê chuột. */
export function IconButton({
  label,
  tone,
  children,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      {...rest}
      className={`ad-icon-btn ${tone ? `is-${tone}` : ""}`}
    >
      {children}
    </button>
  );
}
