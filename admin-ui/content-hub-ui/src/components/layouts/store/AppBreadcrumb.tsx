import { memo } from "react";
import { Link, useLocation } from "react-router-dom";
import { HUB_GROUPS } from "../../../config/soon/places";
import navigation from "./nav";

const pages = navigation.flatMap((group) => group.items);

/** Trang con không có trong menu. */
const SUB_PAGES: Record<string, string> = {
  newUser: "New user",
  permissions: "Permissions",
};

/** Lộ trình không nằm trong menu nên tự khai báo đường dẫn của nó. */
const roadmapCrumbs = (path: string) => {
  const [, area, section, last] = path.split("/");
  if (area !== "admin" || (section !== "roadmap" && section !== "hub"))
    return [];
  const group = Object.values(HUB_GROUPS).find(({ slug }) => slug === last);
  const name = group?.name ?? last?.toUpperCase();
  return [
    { name: "Lộ trình", to: "/admin/roadmap" },
    ...(name ? [{ name, to: path }] : []),
  ];
};

const AppBreadcrumb = () => {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "");

  const crumbs = pages
    .filter(({ to }) => path === to || path.startsWith(`${to}/`))
    .map(({ name, to }) => ({ name, to }));

  const last = path.split("/").pop() ?? "";
  crumbs.push(...roadmapCrumbs(path));
  if (SUB_PAGES[last]) crumbs.push({ name: SUB_PAGES[last], to: path });

  return (
    <nav className="ad-crumbs" aria-label="Breadcrumb">
      <ol>
        {crumbs.map(({ name, to }, index) => (
          <li key={to}>
            {index === crumbs.length - 1 ? (
              <span aria-current="page">{name}</span>
            ) : (
              <Link to={to}>{name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default memo(AppBreadcrumb);
