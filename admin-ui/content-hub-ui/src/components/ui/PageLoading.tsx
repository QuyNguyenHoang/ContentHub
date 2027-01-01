import "./ui.css";

/** Hiện trong lúc tải mã của trang, khung và menu vẫn giữ nguyên. */
export default function PageLoading() {
  return (
    <div className="ui-loading" role="status">
      <span className="ui-progress" />
      <span className="ad-sr">Đang mở trang</span>
      <div aria-hidden>
        <i style={{ width: "38%", height: "1.9rem" }} />
        <i style={{ width: "62%" }} />
        <i style={{ height: "9rem" }} />
        <i style={{ height: "9rem" }} />
      </div>
    </div>
  );
}
