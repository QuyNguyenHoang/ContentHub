import { Link } from "react-router-dom";
import PageHeader from "../../components/admin/PageHeader";
import useRoles from "../../components/hooks/useRoles";
import usePageTitle from "../../components/hooks/usePageTitle";
import { canSeeItem, HUB_GROUPS, HUB_ZONES } from "../../config/soon";
import { splitGroup } from "./splitGroup";
import "./Hub.css";

const describe = (live: number, soon: number) =>
  [live && `${live} đang dùng được`, soon && `${soon} sắp có`]
    .filter(Boolean)
    .join(", ");

/** Mọi nhóm chức năng, gom theo khu. */
export default function HubIndex() {
  const roles = useRoles();
  usePageTitle("Tất cả chức năng");

  const zones = HUB_ZONES.map(({ name, memberName, groups }) => ({
    name: memberName ?? name,
    groups: groups
      .map((code) => ({
        code,
        ...splitGroup(code, (item) => canSeeItem(item, roles)),
      }))
      .filter(({ live, soon }) => live.length + soon.length > 0),
  })).filter(({ groups }) => groups.length > 0);

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title="Tất cả chức năng"
        description="Chọn một nhóm để xem phần đang dùng được và phần sắp có."
      />
      {zones.map(({ name, groups }) => (
        <section key={name} className="hb-zone">
          <h2>{name}</h2>
          <ul className="hb-grid">
            {groups.map(({ code, live, soon }) => (
              <li key={code}>
                <Link
                  className="ad-card hb-card"
                  to={`/hub/${HUB_GROUPS[code].slug}`}
                >
                  <strong>{HUB_GROUPS[code].name}</strong>
                  <span>{describe(live.length, soon.length)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
