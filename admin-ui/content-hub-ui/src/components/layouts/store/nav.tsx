import type { ReactNode } from "react";
import { ADMIN_SECTIONS, FEATURES } from "../../../config/features";

export interface NavItem {
  name: string;
  to: string;
  icon: ReactNode;
  description: string;
  /** Chỉ sáng khi đúng địa chỉ này, không tính các trang con. */
  exact?: boolean;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

/** Menu quản trị, đọc từ file khai báo chức năng. */
const nav: NavGroup[] = ADMIN_SECTIONS.map((section) => ({
  title: section,
  items: FEATURES.flatMap(({ menu, route, icon: Icon, en, exact }) =>
    menu === "admin" && route && en?.section === section
      ? [
          {
            name: en.label,
            to: route,
            icon: <Icon />,
            description: en.description,
            exact,
          },
        ]
      : [],
  ),
}));

export default nav;
