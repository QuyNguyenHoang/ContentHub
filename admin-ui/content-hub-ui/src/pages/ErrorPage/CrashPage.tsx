import { useRouteError } from "react-router-dom";
import { BsExclamationTriangle } from "react-icons/bs";
import Button from "../../components/admin/Button";
import "../../components/admin/admin.css";
import "../../components/layouts/store/AdminLayout.css";

/** Hiện khi một trang bị lỗi ngoài dự tính hoặc không tải được mã. */
export default function CrashPage() {
  const error = useRouteError();
  console.error("Page crashed:", error);

  return (
    <main className="ad-shell ad-crash">
      <div className="ad-state">
        <BsExclamationTriangle aria-hidden />
        <h1>Trang này đang gặp lỗi</h1>
        <p>
          Hãy tải lại trang. Nếu vẫn lỗi, quay về trang chủ và thử lại sau ít
          phút.
        </p>
        <div className="ad-actions">
          <Button variant="primary" onClick={() => window.location.reload()}>
            Tải lại trang
          </Button>
          <a href="/home" className="ad-btn">
            Về trang chủ
          </a>
        </div>
      </div>
    </main>
  );
}
