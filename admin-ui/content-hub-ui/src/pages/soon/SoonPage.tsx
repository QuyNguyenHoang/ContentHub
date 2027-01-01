import { Link, useNavigate } from "react-router-dom";
import { BsArrowLeft, BsCheck2 } from "react-icons/bs";
import Button from "../../components/admin/Button";
import SoonBadge from "../../components/ui/SoonBadge";
import { GROUPS, type Feature } from "../../config/features";
import "./SoonPage.css";

export default function SoonPage({ feature }: { feature: Feature }) {
  const navigate = useNavigate();
  const { icon: Icon, label, description, bullets = [], group } = feature;

  return (
    <div className="ux-page sp-page">
      <section className="ad-card sp-card">
        <div className="sp-head">
          <span className="sp-icon">
            <Icon aria-hidden />
          </span>
          <div>
            <p className="sp-group">
              {GROUPS[group]} <SoonBadge />
            </p>
            <h1>{label}</h1>
            <p>{description}</p>
          </div>
        </div>

        {bullets.length > 0 && (
          <div className="sp-list">
            <h2>Sẽ có gì</h2>
            <ul>
              {bullets.map((bullet) => (
                <li key={bullet}>
                  <BsCheck2 aria-hidden />
                  {bullet}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="ad-actions sp-actions">
          <Button
            icon={<BsArrowLeft aria-hidden />}
            // Mở thẳng trang này từ bên ngoài thì không có trang trước để quay lại
            onClick={() =>
              window.history.state?.idx > 0 ? navigate(-1) : navigate("/home")
            }
          >
            Quay lại
          </Button>
          <Link className="ad-btn is-primary" to="/roadmap">
            Xem lộ trình
          </Link>
        </div>
      </section>
    </div>
  );
}
