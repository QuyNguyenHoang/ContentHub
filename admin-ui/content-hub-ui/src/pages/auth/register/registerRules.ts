import { isAxiosError } from "axios";
import type { RegisterRequestDto } from "../../../api/auth/auth.api";

export type RegisterErrors = Partial<Record<keyof RegisterRequestDto, string>>;

/** Cùng quy tắc mật khẩu mặc định của ASP.NET Identity ở backend. */
export const PASSWORD_RULES = [
  { label: "6 characters or more", test: (v: string) => v.length >= 6 },
  { label: "An uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { label: "A lowercase letter", test: (v: string) => /[a-z]/.test(v) },
  { label: "A number", test: (v: string) => /[0-9]/.test(v) },
  {
    label: "A symbol, like ! or @",
    test: (v: string) => /[^A-Za-z0-9]/.test(v),
  },
];

/** Ô của bước đầu, còn lại thuộc bước hai. */
export const FIRST_STEP = ["firstName", "lastName", "email", "dob"] as const;

export const isFirstStep = (key: string) =>
  (FIRST_STEP as readonly string[]).includes(key);

export const STRENGTHS = ["Too weak", "Fair", "Good", "Strong"] as const;

/** 0 đến 3. Đủ quy tắc mới qua mức yếu, sau đó tính theo độ dài. */
export const measurePassword = (password: string) =>
  !PASSWORD_RULES.every(({ test }) => test(password)) ||
  new Set(password).size < 5
    ? 0
    : password.length >= 14
      ? 3
      : password.length >= 10
        ? 2
        : 1;

/** Ngày hôm nay theo giờ máy người dùng, dạng "YYYY-MM-DD". */
export const today = () => new Date().toLocaleDateString("en-CA");

/** Cùng quy tắc với RegisterRequestDto.cs. */
export const validateRegister = (form: RegisterRequestDto): RegisterErrors => {
  const errors: RegisterErrors = {};

  const name = (key: "firstName" | "lastName", label: string) => {
    const value = form[key].trim();
    if (!value) errors[key] = `Enter your ${label}`;
    else if (value.length > 100) errors[key] = "Use 100 characters or fewer";
  };
  name("firstName", "first name");
  name("lastName", "last name");

  const userName = form.userName.trim();
  if (!userName) errors.userName = "Choose a username";
  else if (!/^[a-zA-Z0-9_]+$/.test(userName))
    errors.userName = "Use only letters without accents, numbers and _";
  else if (userName.length > 50) errors.userName = "Use 50 characters or fewer";

  const email = form.email.trim();
  if (!email) errors.email = "Enter your email";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter an email like name@example.com";
  else if (email.length > 150) errors.email = "Use 150 characters or fewer";

  if (form.dob && (form.dob > today() || form.dob < "1900-01-01"))
    errors.dob = "Enter a valid date of birth";

  if (!form.password) errors.password = "Choose a password";
  else if (form.password.length > 100)
    errors.password = "Use 100 characters or fewer";
  else if (!PASSWORD_RULES.every((rule) => rule.test(form.password)))
    errors.password = "This password is missing something from the list";

  if (!form.confirmPassword) errors.confirmPassword = "Type the password again";
  else if (form.confirmPassword !== form.password)
    errors.confirmPassword = "The two passwords do not match";

  return errors;
};

/** Lỗi theo từng ô từ server, "FirstName" thành "firstName". */
export const readFieldErrors = (error: unknown): RegisterErrors => {
  if (!isAxiosError(error)) return {};
  const errors: unknown = error.response?.data?.errors;
  if (!errors || typeof errors !== "object") return {};
  return Object.fromEntries(
    Object.entries(errors as Record<string, string[]>).map(
      ([key, messages]) => {
        const name = key.replace(/^\$\./, "");
        return [name.charAt(0).toLowerCase() + name.slice(1), messages[0]];
      },
    ),
  );
};
