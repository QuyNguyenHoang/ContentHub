import type { HTMLInputTypeAttribute } from "react";
import type { IconType } from "react-icons";

interface Props {
  label: string;
  /** Đường dẫn tới dữ liệu, ví dụ "experiences[0].company". Dùng làm id của ô nhập. */
  path: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
  icon?: IconType;
  required?: boolean;
  type?: HTMLInputTypeAttribute;
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
  /** Có số dòng thì hiện ô nhiều dòng. */
  rows?: number;
  wide?: boolean;
}

/** Một ô nhập có nhãn, gợi ý và thông báo lỗi. */
export default function PortfolioField({
  label,
  path,
  value,
  onChange,
  onBlur,
  error,
  hint,
  icon: Icon,
  required = false,
  type = "text",
  placeholder,
  autoComplete = "off",
  maxLength = 150,
  rows,
  wide = false,
}: Props) {
  const note = error ?? hint;
  const shared = {
    id: path,
    value,
    onBlur,
    required,
    placeholder,
    autoComplete,
    maxLength,
    className: error ? "form-control is-invalid" : "form-control",
    "aria-invalid": Boolean(error),
    "aria-describedby": note ? `${path}-note` : undefined,
  };

  return (
    <div className={wide ? "pf-field pf-field-wide" : "pf-field"}>
      <label htmlFor={path}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {rows ? (
        <textarea
          {...shared}
          rows={rows}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <div className={Icon ? "pf-input has-icon" : "pf-input"}>
          {Icon && <Icon aria-hidden="true" />}
          <input
            {...shared}
            type={type}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
      )}
      {note && (
        <small id={`${path}-note`} className={error ? "pf-error" : undefined}>
          {note}
        </small>
      )}
    </div>
  );
}
