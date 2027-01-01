import { Link } from "react-router-dom";
import SoonButton from "../../ui/SoonButton";

export default function UserFooter() {
  return (
    <footer className="ux-footer">
      <p>&copy; {new Date().getFullYear()} ContentHub</p>
      <nav aria-label="Cuối trang">
        <Link to="/home">Trang chủ</Link>
        <Link to="/posts">Bài viết</Link>
        <Link to="/roadmap">Lộ trình</Link>
        <Link to="/help">Trợ giúp</Link>
        <Link to="/changelog">Có gì mới</Link>
        <Link to="/privacy">Quyền riêng tư</Link>
      </nav>
      <SoonButton feature="home-newsletter" />
    </footer>
  );
}
