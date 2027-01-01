import { Link } from "react-router-dom";
import PageHeader from "../../components/admin/PageHeader";
import ShortcutList from "../../components/layouts/user/ShortcutList";
import SoonButton from "../../components/ui/SoonButton";
import "./Help.css";

const QUESTIONS = [
  {
    ask: "Tôi viết bài xong thì bài đi đâu?",
    answer:
      "Bài gửi đi sẽ chờ quản trị viên duyệt. Được duyệt thì bài hiện trong danh sách Bài viết.",
  },
  {
    ask: "Bản nháp có bị mất không?",
    answer:
      "Trình soạn bài tự lưu trên trình duyệt này sau mỗi lần bạn gõ. Khi có đủ ảnh bìa và thẻ, bản nháp còn được lưu lên máy chủ.",
  },
  {
    ask: "Ghi chú, lịch, CV của tôi nằm ở đâu?",
    answer:
      "Các phần này chỉ nằm trên trình duyệt bạn đang dùng. Ghi chú và CV có nút xuất file để bạn mang sang máy khác.",
  },
  {
    ask: "Nhãn Soon nghĩa là gì?",
    answer:
      "Chức năng đó chưa dùng được. Trang Lộ trình cho biết mọi chức năng đang ở đâu.",
  },
  {
    ask: "Mất mạng thì đọc được gì?",
    answer:
      "Bạn đọc lại được 20 bài đã mở gần nhất trong trang Đọc khi mất mạng.",
  },
];

export default function HelpPage() {
  return (
    <div className="ux-page ad-page hp-page">
      <PageHeader title="Trợ giúp" description="Câu hỏi hay gặp và phím tắt.">
        <SoonButton feature="feedback" />
      </PageHeader>
      <section className="ad-card hp-questions">
        {QUESTIONS.map(({ ask, answer }) => (
          <details key={ask}>
            <summary>{ask}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </section>
      <section className="ad-card hp-box">
        <h2>Phím tắt</h2>
        <ShortcutList />
      </section>
      <p>
        Xem thêm <Link to="/changelog">Có gì mới</Link>,{" "}
        <Link to="/roadmap">Lộ trình</Link> và{" "}
        <Link to="/privacy">Quyền riêng tư</Link>.
      </p>
    </div>
  );
}
