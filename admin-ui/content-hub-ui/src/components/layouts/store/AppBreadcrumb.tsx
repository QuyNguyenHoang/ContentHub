import { memo } from "react";
import { Link, useLocation } from "react-router-dom";
import navigation from "./nav";

const pages = navigation.flatMap((group) => group.items);

/** Trang con không có trong menu. */
const SUB_PAGES: Record<string, string> = {
  newUser: "New user",
  permissions: "Permissions",
};

const AppBreadcrumb = () => {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "");

  const crumbs = pages
    .filter(({ to }) => path === to || path.startsWith(`${to}/`))
    .map(({ name, to }) => ({ name, to }));

  const last = path.split("/").pop() ?? "";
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
