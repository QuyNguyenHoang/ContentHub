import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  BsCheckCircle,
  BsCopy,
  BsEye,
  BsEyeSlash,
  BsShuffle,
} from "react-icons/bs";
import { authApi, type RegisterRequestDto } from "../../../api/auth/auth.api";
import Button, { IconButton } from "../../../components/admin/Button";
import Field from "../../../components/admin/Field";
import PageHeader from "../../../components/admin/PageHeader";
import { readError } from "../../../components/common/readError";
import useToast from "../../../components/common/useToast";
import { focusFirstError } from "../../../features/auth/authHelpers";
import {
  PASSWORD_RULES,
  readFieldErrors,
  today,
  validateRegister,
  type RegisterErrors,
} from "../../auth/register/registerRules";

const EMPTY: RegisterRequestDto = {
  firstName: "",
  lastName: "",
  userName: "",
  email: "",
  password: "",
  confirmPassword: "",
  dob: null,
};

const CHARS = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*";

/** Tạo lại tới khi mật khẩu đủ mọi loại ký tự mà máy chủ yêu cầu. */
function generatePassword(length = 14): string {
  let password = "";
  do {
    password = Array.from(
      crypto.getRandomValues(new Uint32Array(length)),
      (value) => CHARS[value % CHARS.length],
    ).join("");
  } while (!PASSWORD_RULES.every(({ test }) => test(password)));
  return password;
}

export default function NewUser() {
  const [form, setForm] = useState<RegisterRequestDto>(EMPTY);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<RegisterRequestDto | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const { notify, toast } = useToast();

  const change = (key: keyof RegisterRequestDto, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const copyPassword = async () => {
    try {
      await navigator.clipboard.writeText(form.password);
      notify("Password copied");
    } catch {
      notify("Could not copy. Select the password and copy it.", "danger");
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const request: RegisterRequestDto = {
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      userName: form.userName.trim(),
      email: form.email.trim(),
      confirmPassword: form.password, // quản trị viên nhìn thấy mật khẩu nên không cần gõ lại
      dob: form.dob || null,
    };
    const found = validateRegister(request);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      focusFirstError(formRef.current!);
      return;
    }
    setSaving(true);
    try {
      await authApi.registerApi(request);
      setCreated(request);
    } catch (error) {
      const fieldErrors = readFieldErrors(error);
      setErrors(fieldErrors);
      if (Object.keys(fieldErrors).length > 0)
        focusFirstError(formRef.current!);
      else notify(readError(error, "Could not create this user"), "danger");
    } finally {
      setSaving(false);
    }
  };

  const input = (
    key: keyof RegisterRequestDto,
    label: string,
    options: { type?: string; hint?: string; optional?: boolean } = {},
  ) => (
    <Field
      label={label}
      hint={options.hint}
      error={errors[key]}
      required={!options.optional}
    >
      {(id) => (
        <input
          id={id}
          type={options.type ?? "text"}
          className="ad-input"
          autoComplete="off"
          max={options.type === "date" ? today() : undefined}
          aria-invalid={Boolean(errors[key])}
          value={form[key] ?? ""}
          onChange={(event) => change(key, event.target.value)}
        />
      )}
    </Field>
  );

  return (
    <div className="ad-page">
      <PageHeader
        title="New user"
        description="The person gets an email with a link to verify the account."
      >
        <Link className="ad-btn" to="/admin/users">
          Back to users
        </Link>
      </PageHeader>

      <section className="ad-card" style={{ maxWidth: "46rem" }}>
        {created ? (
          <div className="ad-state" role="status">
            <BsCheckCircle
              aria-hidden
              style={{ color: "var(--ad-success-text)" }}
            />
            <strong>{created.userName} was created</strong>
            <p>We sent a verification link to {created.email}.</p>
            <div className="ad-actions">
              <Button
                onClick={() => {
                  setForm(EMPTY);
                  setCreated(null);
                }}
              >
                Create another
              </Button>
              <Link className="ad-btn is-primary" to="/admin/users">
                Back to users
              </Link>
            </div>
          </div>
        ) : (
          <form
            ref={formRef}
            className="ad-card-body ad-form"
            noValidate
            onSubmit={(event) => void submit(event)}
          >
            <div className="ad-form ad-form-2">
              {input("firstName", "First name")}
              {input("lastName", "Last name")}
              {input("userName", "Username", {
                hint: "Letters without accents, numbers and _.",
              })}
              {input("email", "Email", { type: "email" })}
              {input("dob", "Date of birth", {
                type: "date",
                hint: "Optional.",
                optional: true,
              })}
            </div>
            <Field
              label="Password"
              required
              error={errors.password}
              hint="At least 6 characters, with an uppercase letter, a lowercase letter, a number and a symbol."
            >
              {(id) => (
                <div className="ad-with-btn">
                  <input
                    id={id}
                    type={showPassword ? "text" : "password"}
                    className="ad-input"
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.password)}
                    value={form.password}
                    onChange={(event) => change("password", event.target.value)}
                  />
                  <IconButton
                    label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((current) => !current)}
                  >
                    {showPassword ? <BsEyeSlash /> : <BsEye />}
                  </IconButton>
                  <IconButton
                    label="Copy password"
                    disabled={!form.password}
                    onClick={() => void copyPassword()}
                  >
                    <BsCopy />
                  </IconButton>
                  <IconButton
                    label="Make a strong password"
                    onClick={() => {
                      change("password", generatePassword());
                      setShowPassword(true);
                    }}
                  >
                    <BsShuffle />
                  </IconButton>
                </div>
              )}
            </Field>
            <div className="ad-actions" style={{ justifyContent: "flex-end" }}>
              <Button type="submit" variant="primary" loading={saving}>
                {saving ? "Creating..." : "Create user"}
              </Button>
            </div>
          </form>
        )}
      </section>
      {toast}
    </div>
  );
}
