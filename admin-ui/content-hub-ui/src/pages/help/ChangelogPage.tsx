import PageHeader from "../../components/admin/PageHeader";
import "./Help.css";

const RELEASES = [
  {
    time: "Tháng 1 năm 2027",
    groups: [
      {
        title: "Viết và lên kế hoạch",
        items: [
          "Trình soạn bài mới: gõ / để chèn khối, tìm và thay, mẫu bài, nhập và xuất Markdown",
          "Chèn công thức, video YouTube, chú thích cuối trang và kéo khối để đổi chỗ",
          "Lịch nội dung, bảng ý tưởng và ghi chú",
        ],
      },
      {
        title: "Đọc",
        items: [
          "Lọc bài theo nhiều điều kiện, bốn kiểu xem",
          "Tô sáng đoạn hay, sao chép đoạn trích kèm liên kết, code có màu",
          "Mục lục, nghe bài, ghi chú riêng, mã QR và đọc khi mất mạng",
        ],
      },
      {
        title: "Nghề nghiệp",
        items: [
          "Tạo CV theo năm mẫu, so với tin tuyển dụng",
          "Kể chi tiết và trình chiếu dự án",
        ],
      },
      {
        title: "Công cụ",
        items: [
          "Sửa ảnh và xem video ngay trên máy",
          "Đổi màu, font, cỡ chữ, ảnh nền và hẹn giờ nền tối",
        ],
      },
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="ux-page ad-page hp-page">
      <PageHeader title="Có gì mới" />
      {RELEASES.map(({ time, groups }) => (
        <section key={time} className="ad-card hp-box">
          <h2>{time}</h2>
          {groups.map(({ title, items }) => (
            <div key={title}>
              <h3>{title}</h3>
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
