import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import PageHeader from "../../components/admin/PageHeader";
import SoonBadge from "../../components/ui/SoonBadge";
import { FEATURES } from "../../config/features";
import navigation from "../../components/layouts/store/nav";
import type { RootState } from "../../components/layouts/store/store";
import "../dashboard/Dashboard.css";

const soon = FEATURES.filter(
  ({ group, status, en }) => group === "admin" && status === "soon" && en,
);

export default function Home() {
  const user = useSelector((state: RootState) => state.auth.user);
  const name = user?.firstName || user?.userName;

  return (
    <div className="ad-page">
      <PageHeader
        title={name ? `Welcome back, ${name}` : "Welcome back"}
        description="Choose where you want to work today."
      />
      {navigation.map((group) => {
        const items = group.items.filter((item) => item.to !== "/admin");
        return (
          <section key={group.title}>
            <h2 className="ad-section-title">{group.title}</h2>
            <ul className="ad-shortcuts">
              {items.map((item) => (
                <li key={item.to}>
                  <Link className="ad-card" to={item.to}>
                    {item.icon}
                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.description}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {soon.length > 0 && (
        <section>
          <h2 className="ad-section-title">Coming soon</h2>
          <p className="ad-roadmap-link">
            <Link className="ad-more" to="/admin/roadmap">
              Xem lộ trình quản trị đầy đủ
            </Link>
          </p>
          <ul className="ad-shortcuts">
            {soon.map(({ key, icon: Icon, en }) => (
              <li key={key}>
                <div className="ad-card is-soon">
                  <Icon aria-hidden />
                  <div>
                    <strong>
                      {en?.label} <SoonBadge />
                    </strong>
                    <p>{en?.description}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
