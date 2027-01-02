import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { BsExclamationCircle, BsLock, BsPerson } from "react-icons/bs";
import type { LoginRequestDto } from "../../../api/auth/auth.api";
import photo from "../../../assets/images/home/wall-team.webp";
import AuthField from "../AuthField";
import AuthLayout from "../AuthLayout";
import GoogleButton from "../GoogleButton";
import { SHOW_SOON_TO_GUESTS } from "../../../config/soon/places";

const DEMO: LoginRequestDto = { username: "Demo", password: "Demo@123" };

interface Props {
  remember: boolean;
  onRemember: (remember: boolean) => void;
  form: LoginRequestDto;
  errors: Partial<LoginRequestDto>;
  /** Lỗi chung, ví dụ sai mật khẩu. */
  message: string;
  loading: boolean;
  onChange: (change: Partial<LoginRequestDto>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onError: (message: string) => void;
}

export default function LoginForm({
  remember,
  onRemember,
  form,
  errors,
  message,
  loading,
  onChange,
  onSubmit,
  onError,
}: Props) {
  return (
    <AuthLayout
      title="Sign in"
      subtitle={
        <>
          New to ContentHub? <Link to="/register">Create an account</Link>
        </>
      }
      image={photo}
      headline="Welcome back."
      caption="Pick up your reading, answer comments and keep writing."
    >
      <GoogleButton disabled={loading} onError={onError} />

      <form className="au-form" noValidate onSubmit={onSubmit}>
        {message && (
          <p className="au-alert" role="alert">
            <BsExclamationCircle aria-hidden="true" />
            {message}
          </p>
        )}
        <AuthField
          name="username"
          label="Username"
          icon={BsPerson}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={form.username}
          error={errors.username}
          onChange={(event) => onChange({ username: event.target.value })}
        />
        <AuthField
          name="password"
          label="Password"
          icon={BsLock}
          type="password"
          autoComplete="current-password"
          required
          value={form.password}
          error={errors.password}
          onChange={(event) => onChange({ password: event.target.value })}
        />
        <div className="au-remember">
          <label className="au-check">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => onRemember(event.target.checked)}
            />
            Remember my username
          </label>
          {SHOW_SOON_TO_GUESTS && (
            <Link className="au-forgot" to="/forgot-password">
              Forgot your password?
            </Link>
          )}
        </div>
        <button
          type="submit"
          className="au-button au-primary"
          disabled={loading}
        >
          {loading && (
            <span
              className="spinner-border spinner-border-sm"
              aria-hidden="true"
            />
          )}
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="au-demo">
        <p>
          <strong>Just looking around?</strong>
          Username {DEMO.username}, password {DEMO.password}
        </p>
        <button
          type="button"
          className="au-button"
          disabled={loading}
          onClick={() => onChange(DEMO)}
        >
          Fill in
        </button>
      </div>
    </AuthLayout>
  );
}
