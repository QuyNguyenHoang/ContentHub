import { useState, type FormEvent } from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { authApi, type RegisterRequestDto } from "../../api/auth/auth.api";
import type { RootState } from "../../components/layouts/store/store";
import RegisterDone from "../../pages/auth/register/RegisterDone";
import RegisterForm from "../../pages/auth/register/RegisterForm";
import {
  readFieldErrors,
  isFirstStep,
  validateRegister,
  type RegisterErrors,
} from "../../pages/auth/register/registerRules";
import { focusFirstError, landingPage, readAuthError } from "./authHelpers";

export default function RegisterComponent() {
  const { accessToken, user } = useSelector((state: RootState) => state.auth);
  const location = useLocation();
  const [form, setForm] = useState<RegisterRequestDto>({
    firstName: "",
    lastName: "",
    userName: "",
    email: "",
    password: "",
    confirmPassword: "",
    dob: null,
  });
  const [step, setStep] = useState<1 | 2>(1);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [message, setMessage] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [agreeError, setAgreeError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<{ email: string; userName: string } | null>(
    null,
  );

  if (accessToken)
    return <Navigate to={landingPage(user, location.state)} replace />;
  if (done) return <RegisterDone {...done} />;

  const change = (next: Partial<RegisterRequestDto>) => {
    setForm((current) => ({ ...current, ...next }));
    setErrors((current) => {
      const rest = { ...current };
      for (const key of Object.keys(next))
        delete rest[key as keyof RegisterRequestDto];
      return rest;
    });
    setMessage("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const element = event.currentTarget;
    const found = validateRegister(form);
    if (step === 1) {
      const first: RegisterErrors = Object.fromEntries(
        Object.entries(found).filter(([key]) => isFirstStep(key)),
      );
      setErrors(first);
      if (Object.keys(first).length > 0) return focusFirstError(element);
      setStep(2);
      requestAnimationFrame(() => element.querySelector("input")?.focus());
      return;
    }
    const missingAgreement = agreed ? "" : "Tick this box to create an account";
    setErrors(found);
    setAgreeError(missingAgreement);
    setMessage("");
    if (Object.keys(found).length > 0 || missingAgreement) {
      focusFirstError(element);
      return;
    }

    const request: RegisterRequestDto = {
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      userName: form.userName.trim(),
      email: form.email.trim(),
      dob: form.dob || null, // server không nhận chuỗi trống
    };

    setLoading(true);
    try {
      await authApi.registerApi(request);
      setDone({ email: request.email, userName: request.userName });
    } catch (error) {
      const fieldErrors = readFieldErrors(error);
      setErrors(fieldErrors);
      if (Object.keys(fieldErrors).some(isFirstStep)) setStep(1);
      if (Object.keys(fieldErrors).length > 0) focusFirstError(element);
      else
        setMessage(
          readAuthError(error, "Could not create your account. Try again."),
        );
    } finally {
      setLoading(false);
    }
  };

  return (
    <RegisterForm
      step={step}
      onBack={() => {
        setStep(1);
        setErrors({});
        setMessage("");
      }}
      form={form}
      errors={errors}
      message={message}
      agreed={agreed}
      agreeError={agreeError}
      loading={loading}
      onChange={change}
      onAgree={(value) => {
        setAgreed(value);
        setAgreeError("");
      }}
      onSubmit={(event) => void submit(event)}
      onError={setMessage}
    />
  );
}
