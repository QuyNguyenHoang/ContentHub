import { createLocalStore, isStringList } from "./localStore";

const isBoolean = (value: unknown): value is boolean =>
  typeof value === "boolean";

export const MAX_RECENT = 6;

/** Mã chức năng được ghim lên đầu menu. */
export const pinnedStore = createLocalStore("pinned", [], isStringList);
/** Nhóm menu đang đóng. */
export const closedGroupsStore = createLocalStore(
  "closed-groups",
  [],
  isStringList,
);
export const sidebarStore = createLocalStore(
  "sidebar-collapsed",
  false,
  isBoolean,
);
/** Trang vừa mở, mới nhất ở đầu. */
export const recentStore = createLocalStore("recent", [], isStringList);

export const toggleItem = (list: string[], item: string) =>
  list.includes(item)
    ? list.filter((other) => other !== item)
    : [...list, item];

export const pushRecent = (list: string[], item: string) =>
  [item, ...list.filter((other) => other !== item)].slice(0, MAX_RECENT);
