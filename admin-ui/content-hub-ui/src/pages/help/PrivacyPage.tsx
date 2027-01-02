import { useState } from "react";
import { BsTrash } from "react-icons/bs";
import Button from "../../components/admin/Button";
import Modal from "../../components/admin/Modal";
import PageHeader from "../../components/admin/PageHeader";
import useToast from "../../components/common/useToast";
import { downloadText } from "../../services/download";
import { clearLocalData, exportLocalData } from "../../services/localStore";
import SoonShelf from "../../components/ui/SoonShelf";
import "./Help.css";

const PARTS = [
  {
    title: "Gửi lên máy chủ ContentHub",
    items: [
      "Thông tin tài khoản, hồ sơ nghề nghiệp và file CV bạn tải lên",
      "Bài viết, bình luận, cảm xúc và người bạn theo dõi",
      "Ảnh bìa và ảnh trong bài",
    ],
  },
  {
    title: "Chỉ nằm trên trình duyệt này",
    items: [
      "Ghi chú, lịch nội dung, ý tưởng, mục đã lưu, ghi chú và đoạn tô sáng khi đọc",
      "CV tạo theo mẫu và phần kể chi tiết về dự án",
      "Bản nháp đang viết, 20 bài mở gần nhất, lựa chọn giao diện và ảnh nền",
      "Tên đăng nhập, nếu bạn chọn nhớ. Mật khẩu không được lưu",
      "Ảnh và video bạn mở trong Sửa ảnh, Xem video không được lưu hay gửi đi",
    ],
  },
  {
    title: "Dịch vụ bên ngoài",
    items: [
      "Google Fonts: tải kiểu chữ khi bạn mở trang",
      "Auth0 và Google: khi bạn chọn đăng nhập bằng Google",
      "GitHub: lấy số sao khi bạn mở dự án có link GitHub",
      "YouTube: khi bài bạn đọc hoặc soạn có video YouTube",
      "Ảnh, video nhúng trong bài được tải từ nơi người viết đặt chúng",
    ],
  },
];

export default function PrivacyPage() {
  const [asking, setAsking] = useState(false);
  const { notify, toast } = useToast();

  return (
    <div className="ux-page ad-page hp-page">
      <PageHeader
        title="Quyền riêng tư"
        description="ContentHub giữ gì của bạn và giữ ở đâu."
      />
      <section className="ad-card hp-box">
        {PARTS.map(({ title, items }) => (
          <div key={title}>
            <h2>{title}</h2>
            <ul>
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <section className="ad-card hp-box">
        <h2>Dữ liệu trên trình duyệt này</h2>
        <p>
          Dùng máy chung thì nên xóa trước khi rời máy. Dữ liệu trên máy chủ
          không bị ảnh hưởng.
        </p>
        <div className="hp-actions">
          <Button
            onClick={() =>
              downloadText(
                "du-lieu-contenthub.json",
                JSON.stringify(exportLocalData(), null, 2),
                "application/json",
              )
            }
          >
            Tải một bản về
          </Button>
          <Button
            variant="danger"
            icon={<BsTrash aria-hidden />}
            onClick={() => setAsking(true)}
          >
            Xóa dữ liệu trên trình duyệt
          </Button>
        </div>
      </section>
      <SoonShelf place="privacy" />
      {asking && (
        <Modal
          title="Xóa dữ liệu trên trình duyệt này?"
          size="sm"
          onClose={() => setAsking(false)}
          footer={
            <>
              <Button data-autofocus onClick={() => setAsking(false)}>
                Hủy
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  clearLocalData();
                  setAsking(false);
                  notify("Đã xóa dữ liệu trên trình duyệt này");
                }}
              >
                Xóa hết
              </Button>
            </>
          }
        >
          <p>
            Ghi chú, lịch, CV theo mẫu, mục đã lưu và bản nháp chưa gửi của bạn
            sẽ mất. Không hoàn tác được.
          </p>
        </Modal>
      )}
      {toast}
    </div>
  );
}
