import { FEATURES } from "./catalog";
import { SHOW_SOON_TO_GUESTS } from "../soon/places";
import { GROUPS } from "./types";
import type { AdminSection, Feature, GroupKey, Role } from "./types";

export { FEATURES } from "./catalog";
export * from "./types";

/** Một mục bất kỳ trong menu trái. */
export const USER_MENU: { title: string; keys: string[] }[] = [
  { title: "Khám phá", keys: ["home", "posts", "collections"] },
  {
    title: "Sáng tạo",
    keys: ["write", "my-posts", "calendar", "ideas", "notes"],
  },
  {
    title: "Thư viện",
    keys: ["media", "image-editor", "player", "documents", "shares"],
  },
  { title: "Nghề nghiệp", keys: ["portfolio", "cv-builder", "projects"] },
  { title: "Liên lạc", keys: ["notifications", "messages", "assistant"] },
  {
    title: "Cài đặt",
    keys: ["profile", "security", "appearance", "roadmap"],
  },
];

const byKey = new Map(FEATURES.map((feature) => [feature.key, feature]));

export const getFeature = (key: string): Feature => {
  const feature = byKey.get(key);
  if (!feature) throw new Error(`Unknown feature: ${key}`);
  return feature;
};

/** Token ghi vai trò dạng "admin;user". Người chưa đăng nhập là "guest". */
export const readRoles = (roles?: string | null): Role[] => {
  if (roles === undefined || roles === null) return ["guest"];
  const known = roles
    .split(";")
    .map((role) => role.trim().toLowerCase())
    .filter((role): role is Role => role === "user" || role === "admin");
  return known.length > 0 ? known : ["guest"];
};

export const canUse = (feature: Feature, roles: Role[]) =>
  feature.roles.some((role) => roles.includes(role));

/** Khách không thấy mục Soon khi cờ cấu hình đang tắt. */
export const canSeeSoon = (roles: Role[]) =>
  SHOW_SOON_TO_GUESTS || !roles.includes("guest");

/** Mục được phép hiện ra với người này. */
export const canSee = (feature: Feature, roles: Role[]) =>
  canUse(feature, roles) && (feature.status === "ready" || canSeeSoon(roles));

export const userMenu = (roles: Role[]) =>
  USER_MENU.map(({ title, keys }) => ({
    title,
    items: keys.map(getFeature).filter((feature) => canSee(feature, roles)),
  })).filter(({ items }) => items.length > 0);

export const ADMIN_SECTIONS: AdminSection[] = ["Overview", "Content", "System"];

export const isActivePath = (feature: Feature, pathname: string) => {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (feature.key === "home" && path === "/") return true;
  if (!feature.route) return false;
  return (
    path === feature.route ||
    (!feature.exact && path.startsWith(`${feature.route}/`))
  );
};

/** Trang ứng với địa chỉ đang mở, ưu tiên địa chỉ khớp dài nhất. */
export const findByPath = (pathname: string): Feature | undefined =>
  FEATURES.filter((feature) => isActivePath(feature, pathname)).sort(
    (a, b) => (b.route?.length ?? 0) - (a.route?.length ?? 0),
  )[0];

/** Trang Soon của khu người dùng, chia theo việc có cần đăng nhập hay không. */
export const soonPages = (needsLogin: boolean) =>
  FEATURES.filter(
    (feature) =>
      feature.status === "soon" &&
      feature.route &&
      !feature.route.startsWith("/admin") &&
      feature.roles.includes("guest") !== needsLogin,
  );

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();

/** Tìm không phân biệt dấu: "ghi chu" vẫn ra "Ghi chú". */
export const matchesText = (text: string, query: string) =>
  plain(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => plain(text).includes(word));

export interface FeatureFilter {
  group: GroupKey | "all";
  status: Feature["status"] | "all";
  query: string;
}

export const filterFeatures = (
  features: Feature[],
  { group, status, query }: FeatureFilter,
) =>
  features.filter(
    (feature) =>
      (group === "all" || feature.group === group) &&
      (status === "all" || feature.status === status) &&
      matchesText(
        `${feature.label} ${feature.description} ${(feature.bullets ?? []).join(" ")}`,
        query,
      ),
  );

/** Tên nhóm trong menu, dùng cho đường dẫn ở đầu trang. */
export const menuTitle = (feature: Feature) =>
  USER_MENU.find(({ keys }) => keys.includes(feature.key))?.title ??
  GROUPS[feature.group];
