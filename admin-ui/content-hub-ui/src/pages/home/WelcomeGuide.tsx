import { BsXLg } from "react-icons/bs";
import { Link } from "react-router-dom";
import { IconButton } from "../../components/admin/Button";
import { getFeature } from "../../config/features";
import { createLocalStore, useLocalStore } from "../../services/localStore";
import "./WelcomeGuide.css";

const STEPS = ["portfolio", "write", "calendar", "appearance"];

const guideStore = createLocalStore(
  "guide-closed",
  false,
  (value): value is boolean => typeof value === "boolean",
  { perUser: true },
);

/** Gợi ý cho người mới đăng nhập, đóng lại thì không hiện nữa. */
export default function WelcomeGuide() {
  const closed = useLocalStore(guideStore);
  if (closed) return null;
  return (
    <section className="wg-card" aria-label="Bắt đầu với ContentHub">
      <header>
        <h2>Bắt đầu từ đâu?</h2>
        <IconButton label="Đóng hướng dẫn" onClick={() => guideStore.set(true)}>
          <BsXLg />
        </IconButton>
      </header>
      <ul>
        {STEPS.map(getFeature).map(
          ({ key, label, description, icon: Icon, route }) => (
            <li key={key}>
              <Link to={route ?? "/"}>
                <Icon aria-hidden />
                <strong>{label}</strong>
                <span>{description}</span>
              </Link>
            </li>
          ),
        )}
      </ul>
      <p>
        Cần tìm gì cứ bấm <kbd>Ctrl K</kbd>, hoặc xem{" "}
        <Link to="/help">Trợ giúp</Link>.
      </p>
    </section>
  );
}
