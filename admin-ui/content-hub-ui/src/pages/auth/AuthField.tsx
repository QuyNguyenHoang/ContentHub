import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import type { IconType } from "react-icons";
import { BsEye, BsEyeSlash } from "react-icons/bs";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  /** Vừa là tên dữ liệu vừa là id của ô nhập. */
  name: string;
  label: string;
  icon: IconType;
  optional?: boolean;
  error?: string;
  /** Gợi ý hiện dưới ô nhập. */
  hint?: ReactNode;
}

/** Ô nhập có nhãn, biểu tượng, lỗi và nút hiện mật khẩu. */
export default function AuthField({
  name,
  label,
  icon: Icon,
  optional = false,
  error,
  hint,
  type = "text",
  ...input
}: Props) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const notes = [error && `${name}-error`, hint && `${name}-hint`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="au-field">
      <label htmlFor={name}>
        {label}
        {optional && <span> (optional)</span>}
      </label>
      <div className={isPassword ? "au-input has-toggle" : "au-input"}>
        <Icon aria-hidden="true" />
        <input
          {...input}
          id={name}
          name={name}
          type={isPassword && visible ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={notes || undefined}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            title={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}
          >
            {visible ? (
              <BsEyeSlash aria-hidden="true" />
            ) : (
              <BsEye aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {error && (
        <small id={`${name}-error`} className="au-error">
          {error}
        </small>
      )}
      {hint && <div id={`${name}-hint`}>{hint}</div>}
    </div>
  );
}
