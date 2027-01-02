import { canUse, FEATURES, matchesText, type Role } from "../features";
import { groupA } from "./a";
import { groupB } from "./b";
import { groupC } from "./c";
import { groupD } from "./d";
import { groupE } from "./e";
import { groupF } from "./f";
import { groupG } from "./g";
import { groupH } from "./h";
import { groupI } from "./i";
import { groupJ } from "./j";
import { groupK } from "./k";
import { groupL } from "./l";
import { groupM } from "./m";
import { groupN } from "./n";
import { groupP } from "./p";
import { groupQ } from "./q";
import { groupR } from "./r";
import { groupS } from "./s";
import { groupT } from "./t";
import { groupU } from "./u";
import { groupV } from "./v";
import { groupW } from "./w";
import { groupX } from "./x";
import { groupY } from "./y";
import { groupZ } from "./z";
import { HUB_GROUPS, PLACES, type GroupCode, type PlaceKey } from "./places";
import type { SkillKey } from "./skills";
import type { HubItem, HubStatus, Level } from "./types";

export * from "./places";
export * from "./skills";
export * from "./types";

/**
 * Toàn bộ danh mục chức năng của Content Hub, 280 mã. File này nặng, chỉ nên
 * được nạp từ trang tải riêng (lazy), không nhập vào khung hay menu.
 */
export const HUB_ITEMS: HubItem[] = [
  ...groupA,
  ...groupB,
  ...groupC,
  ...groupD,
  ...groupE,
  ...groupF,
  ...groupG,
  ...groupH,
  ...groupI,
  ...groupJ,
  ...groupK,
  ...groupL,
  ...groupM,
  ...groupN,
  ...groupP,
  ...groupQ,
  ...groupR,
  ...groupS,
  ...groupT,
  ...groupU,
  ...groupV,
  ...groupW,
  ...groupX,
  ...groupY,
  ...groupZ,
];

const byId = new Map(HUB_ITEMS.map((item) => [item.id, item]));

export const getHubItem = (id: string) => byId.get(id.toUpperCase());

export const findHubItemByRoute = (route: string) =>
  HUB_ITEMS.find((item) => item.placement === "page" && item.route === route);

export const findHubGroup = (slug: string) =>
  (Object.keys(HUB_GROUPS) as GroupCode[]).find(
    (code) => HUB_GROUPS[code].slug === slug,
  );

/** Mục người này được thấy ở khu người dùng. Mục quản trị chỉ có ở khu quản trị. */
export const canSeeItem = ({ area }: HubItem, roles: Role[]) =>
  area === "public" || (area === "member" && !roles.includes("guest"));

/** Mục Soon của một trang, bỏ những mục đã có nút Soon cũ nhắc tới. */
export const soonOfPlace = (place: PlaceKey) => {
  const old: readonly string[] = PLACES[place].old;
  const told = new Set(
    FEATURES.filter(({ key }) => old.includes(key)).flatMap(
      ({ codes }) => codes ?? [],
    ),
  );
  return HUB_ITEMS.filter(
    (item) =>
      item.placement === "inline" && item.place === place && !told.has(item.id),
  );
};

/** Chức năng liên quan mà người này đang mở được. */
export const relatedOf = ({ related }: HubItem, roles: Role[]) =>
  related.flatMap((key) => {
    const feature = FEATURES.find((other) => other.key === key);
    return feature?.route &&
      feature.status === "ready" &&
      canUse(feature, roles)
      ? [feature]
      : [];
  });

export interface HubFilter {
  group: GroupCode | "all";
  status: HubStatus | "all";
  skill: SkillKey | "all";
  level: Level | "all";
  query: string;
}

export const filterHub = (
  items: HubItem[],
  { group, status, skill, level, query }: HubFilter,
) =>
  items.filter(
    (item) =>
      (group === "all" || item.group === group) &&
      (status === "all" || item.status === status) &&
      (skill === "all" || item.tracks.includes(skill)) &&
      (level === "all" || item.level === level) &&
      matchesText(
        `${item.id} ${item.name} ${item.problem} ${item.skills.join(" ")}`,
        query,
      ),
  );
