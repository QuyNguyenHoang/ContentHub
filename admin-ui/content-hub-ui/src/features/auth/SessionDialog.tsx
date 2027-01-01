import { useState, useSyncExternalStore, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { useDispatch, useSelector } from "react-redux";
import { authApi } from "../../api/auth/auth.api";
import { decodeToken } from "../../api/extensions/decodeToken";
import Button from "../../components/admin/Button";
import Field from "../../components/admin/Field";
import Modal from "../../components/admin/Modal";
import { loginSuccess } from "../../components/layouts/store/slices/authSlice";
import type { RootState } from "../../components/layouts/store/store";
import { finishSignIn, sessionPrompt } from "../../services/session";
import { focusFirstError } from "./authHelpers";
import "../../components/admin/admin.css";

function SessionForm() {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const [username, setUsername] = useState(user?.userName ?? "");
  const [password, setPassword] = useState("");
  const [checked, setChecked] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setChecked(true);
    setMessage("");
    if (!username.trim() || !password)
      return focusFirstError(event.currentTarget);

    setBusy(true);
    try {
      const { data } = await authApi.loginApi({
        username: username.trim(),
        password,
      });
      const next = decodeToken(data.token);
      if (!next) throw new Error("Invalid token");
      dispatch(loginSuccess({ token: data.token, user: next }));
      const sameUser = next.userId === user?.userId;
      finishSignIn(sameUser);
      // Đổi sang tài khoản khác thì không dùng lại trang của tài khoản cũ
      if (!sameUser) window.location.assign("/home");
    } catch (error) {
      setMessage(
        isAxiosError(error) && !error.response
          ? "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại."
          : "Chưa đăng nhập được. Kiểm tra tên đăng nhập và mật khẩu.",
      );
      setBusy(false);
    }
  };

  return (
    <Modal
      size="sm"
      title="Phiên đăng nhập đã hết"
      description="Đăng nhập lại để tiếp tục. Nội dung bạn đang nhập vẫn còn nguyên."
      busy={busy}
      onClose={() => finishSignIn(false)}
      onSubmit={(event) => void submit(event)}
      footer={
        <>
          <Button disabled={busy} onClick={() => finishSignIn(false)}>
            Để sau
          </Button>
          <Button type="submit" variant="primary" loading={busy}>
            {busy ? "Đang đăng nhập..." : "Đăng nhập"}
          </Button>
        </>
      }
    >
      <div className="ad-form">
        <Field
          label="Tên đăng nhập"
          required
          error={checked && !username.trim() ? "Nhập tên đăng nhập" : ""}
        >
          {(id) => (
            <input
              id={id}
              className="ad-input"
              autoComplete="username"
              autoCapitalize="none"
              aria-invalid={checked && !username.trim()}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          )}
        </Field>
        <Field
          label="Mật khẩu"
          required
          error={checked && !password ? "Nhập mật khẩu" : message}
        >
          {(id) => (
            <input
              id={id}
              type="password"
              className="ad-input"
              autoComplete="current-password"
              data-autofocus
              aria-invalid={(checked && !password) || Boolean(message)}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          )}
        </Field>
      </div>
    </Modal>
  );
}

export default function SessionDialog() {
  const open = useSyncExternalStore(
    sessionPrompt.subscribe,
    sessionPrompt.isOpen,
  );
  return open ? <SessionForm /> : null;
}
