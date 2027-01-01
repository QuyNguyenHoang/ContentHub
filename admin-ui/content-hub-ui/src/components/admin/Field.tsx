import { useId, type ReactNode } from "react";

interface Props {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (id: string) => ReactNode;
}

/** Nhãn, ô nhập và chú thích. Ô nhập nhận `id` để nhãn trỏ đúng vào nó. */
export default function Field({
  label,
  hint,
  error,
  required,
  children,
}: Props) {
  const id = useId();
  return (
    <div className="ad-field">
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="ad-required" aria-hidden>
            {" "}
            *
          </span>
        )}
      </label>
      {children(id)}
      {error && (
        <small className="ad-field-error" role="alert">
          {error}
        </small>
      )}
      {hint && <small>{hint}</small>}
    </div>
  );
}
