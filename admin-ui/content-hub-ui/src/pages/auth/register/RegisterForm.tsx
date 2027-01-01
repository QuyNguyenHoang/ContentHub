import type { ChangeEvent, FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  BsCalendarDate,
  BsCheckCircleFill,
  BsCircle,
  BsEnvelope,
  BsExclamationCircle,
  BsLock,
  BsPerson,
  BsPersonBadge,
} from "react-icons/bs";
import type { RegisterRequestDto } from "../../../api/auth/auth.api";
import photo from "../../../assets/images/home/write.webp";
import AuthField from "../AuthField";
import AuthLayout from "../AuthLayout";
import GoogleButton from "../GoogleButton";
import {
  measurePassword,
  PASSWORD_RULES,
  STRENGTHS,
  today,
  type RegisterErrors,
} from "./registerRules";

interface Props {
  step: 1 | 2;
  onBack: () => void;
  form: RegisterRequestDto;
  errors: RegisterErrors;
  /** Lỗi chung, ví dụ tên đăng nhập đã có người dùng. */
  message: string;
  agreed: boolean;
  agreeError: string;
  loading: boolean;
  onChange: (change: Partial<RegisterRequestDto>) => void;
  onAgree: (agreed: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onError: (message: string) => void;
}

export default function RegisterForm({
  step,
  onBack,
  form,
  errors,
  message,
  agreed,
  agreeError,
  loading,
  onChange,
  onAgree,
  onSubmit,
  onError,
}: Props) {
  const strength = measurePassword(form.password);
  const field = (name: keyof RegisterRequestDto) => ({
    name,
    value: form[name] ?? "",
    error: errors[name],
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      onChange({ [name]: event.target.value }),
  });

  return (
    <AuthLayout
      title="Create your account"
      subtitle={
        <>
          Already have one? <Link to="/login">Sign in</Link>
        </>
      }
      image={photo}
      headline="Write what you learn."
      caption="Share posts, follow authors you like and join the discussion."
    >
      {step === 1 && <GoogleButton disabled={loading} onError={onError} />}

      <form className="au-form" noValidate onSubmit={onSubmit}>
        {message && (
          <p className="au-alert" role="alert">
            <BsExclamationCircle aria-hidden="true" />
            {message}
          </p>
        )}
        <p className="au-step" aria-live="polite">
          Step {step} of 2: {step === 1 ? "about you" : "how you sign in"}
        </p>
        {step === 1 ? (
          <>
            <div className="au-row">
              <AuthField
                {...field("firstName")}
                label="First name"
                icon={BsPerson}
                autoComplete="given-name"
                required
              />
              <AuthField
                {...field("lastName")}
                label="Last name"
                icon={BsPerson}
                autoComplete="family-name"
                required
              />
            </div>
            <AuthField
              {...field("email")}
              label="Email"
              icon={BsEnvelope}
              type="email"
              autoComplete="email"
              required
              hint={
                <small>We will send a link here to verify your account.</small>
              }
            />
            <AuthField
              {...field("dob")}
              label="Date of birth"
              icon={BsCalendarDate}
              type="date"
              autoComplete="bday"
              min="1900-01-01"
              max={today()}
              optional
            />
          </>
        ) : (
          <>
            <AuthField
              {...field("userName")}
              label="Username"
              icon={BsPersonBadge}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              hint={<small>You will use this to sign in.</small>}
            />
            <AuthField
              {...field("password")}
              label="Password"
              icon={BsLock}
              type="password"
              autoComplete="new-password"
              required
              hint={
                <>
                  <ul className="au-rules">
                    {PASSWORD_RULES.map(({ label, test }) => {
                      const done = test(form.password);
                      return (
                        <li
                          key={label}
                          className={done ? "is-done" : undefined}
                        >
                          {done ? (
                            <BsCheckCircleFill aria-label="Done:" />
                          ) : (
                            <BsCircle aria-label="Needed:" />
                          )}
                          {label}
                        </li>
                      );
                    })}
                  </ul>
                  {form.password && (
                    <p className="au-strength" data-level={strength}>
                      <i aria-hidden="true" />
                      <span role="status">{STRENGTHS[strength]}</span>
                    </p>
                  )}
                </>
              }
            />
            <AuthField
              {...field("confirmPassword")}
              label="Confirm password"
              icon={BsLock}
              type="password"
              autoComplete="new-password"
              required
            />
            <div>
              <label className="au-check">
                <input
                  type="checkbox"
                  checked={agreed}
                  aria-invalid={Boolean(agreeError)}
                  aria-describedby={agreeError ? "agree-error" : undefined}
                  onChange={(event) => onAgree(event.target.checked)}
                />
                I agree to the Privacy Policy
              </label>
              {agreeError && (
                <small id="agree-error" className="au-error">
                  {agreeError}
                </small>
              )}
            </div>
          </>
        )}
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
          {step === 1
            ? "Continue"
            : loading
              ? "Creating account..."
              : "Create account"}
        </button>
        {step === 2 && (
          <button
            type="button"
            className="au-button"
            disabled={loading}
            onClick={onBack}
          >
            Back
          </button>
        )}
      </form>
    </AuthLayout>
  );
}
