import { useState, type FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { authApi, type LoginRequestDto } from "../../api/auth/auth.api";
import { decodeToken } from "../../api/extensions/decodeToken";
import { loginSuccess } from "../../components/layouts/store/slices/authSlice";
import type { RootState } from "../../components/layouts/store/store";
import LoginForm from "../../pages/auth/login/LoginForm";
import { usernameStore } from "./usernameStore";
import { focusFirstError, landingPage, readAuthError } from "./authHelpers";

export default function LoginComponent() {
  const { accessToken, user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const location = useLocation();
  const [form, setForm] = useState<LoginRequestDto>({
    username: usernameStore.get(),
    password: "",
  });
  const [remember, setRemember] = useState(() => usernameStore.get() !== "");
  const [errors, setErrors] = useState<Partial<LoginRequestDto>>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Nút Exit ở trang quản trị chỉ mở trang này chứ chưa huỷ phiên, đừng chuyển về ngay
  const [exitedToken] = useState(() =>
    (location.state as { exited?: boolean } | null)?.exited
      ? accessToken
      : null,
  );

  // Vừa đăng nhập xong, hoặc đã đăng nhập từ trước mà mở lại trang này
  if (accessToken && accessToken !== exitedToken)
    return <Navigate to={landingPage(user, location.state)} replace />;

  const change = (next: Partial<LoginRequestDto>) => {
    setForm((current) => ({ ...current, ...next }));
    setErrors((current) => {
      const rest = { ...current };
      for (const key of Object.keys(next))
        delete rest[key as keyof LoginRequestDto];
      return rest;
    });
    setMessage("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const element = event.currentTarget;
    const found: Partial<LoginRequestDto> = {};
    if (!form.username.trim()) found.username = "Enter your username";
    if (!form.password) found.password = "Enter your password";
    setErrors(found);
    setMessage("");
    if (Object.keys(found).length > 0) {
      focusFirstError(element);
      return;
    }

    setLoading(true);
    try {
      const { data } = await authApi.loginApi({
        ...form,
        username: form.username.trim(),
      });
      const signedIn = decodeToken(data.token);
      if (!signedIn) throw new Error("Invalid token");
      usernameStore.set(remember ? form.username.trim() : "");
      dispatch(loginSuccess({ token: data.token, user: signedIn }));
    } catch (error) {
      setMessage(readAuthError(error, "Could not sign you in. Try again."));
      setLoading(false);
    }
  };

  return (
    <LoginForm
      remember={remember}
      onRemember={setRemember}
      form={form}
      errors={errors}
      message={message}
      loading={loading}
      onChange={change}
      onSubmit={(event) => void submit(event)}
      onError={setMessage}
    />
  );
}
