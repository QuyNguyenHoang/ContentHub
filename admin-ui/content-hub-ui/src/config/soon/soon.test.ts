import { describe, expect, it } from "vitest";
import { canSee, FEATURES, getFeature } from "../features";
import {
  canSeeItem,
  filterHub,
  HUB_GROUPS,
  HUB_ITEMS,
  HUB_ZONES,
  PLACES,
  SKILL_MAP,
  soonOfPlace,
  type GroupCode,
  type HubFilter,
  type PlaceKey,
} from "./index";

/** Số mã của từng nhóm trong danh mục gốc. Tổng là 280. */
const COUNTS: Record<GroupCode, number> = {
  A: 15,
  B: 16,
  C: 16,
  D: 17,
  E: 15,
  F: 13,
  G: 11,
  H: 17,
  I: 12,
  J: 12,
  K: 8,
  L: 16,
  M: 7,
  N: 9,
  P: 10,
  Q: 12,
  R: 4,
  S: 8,
  T: 6,
  U: 8,
  V: 10,
  W: 8,
  X: 10,
  Y: 13,
  Z: 7,
};

const codes = Object.keys(HUB_GROUPS) as GroupCode[];
const places = Object.keys(PLACES) as PlaceKey[];
const ids = new Set(HUB_ITEMS.map(({ id }) => id));
const ALL: HubFilter = {
  group: "all",
  status: "all",
  skill: "all",
  level: "all",
  query: "",
};

describe("danh mục chức năng", () => {
  it("đủ 280 mã, không trùng, đánh số liền nhau trong từng nhóm", () => {
    expect(HUB_ITEMS).toHaveLength(280);
    expect(ids.size).toBe(280);
    for (const code of codes) {
      const expected = Array.from(
        { length: COUNTS[code] },
        (_, index) => `${code}${String(index + 1).padStart(2, "0")}`,
      );
      const actual = HUB_ITEMS.filter(({ group }) => group === code);
      expect(actual.map(({ id }) => id).sort()).toEqual(expected);
    }
  });

  it.each(HUB_ITEMS)("$id có đủ thông tin", (item) => {
    for (const text of [item.name, item.problem, item.doneWhen])
      expect(text.trim()).not.toBe("");
    expect(item.icon).toBeTruthy();
    expect([1, 2, 3, 4]).toContain(item.level);
    expect(item.skills.length).toBeGreaterThan(0);
    expect(item.tracks.length).toBeGreaterThan(0);
    expect(item.capabilities.length).toBeGreaterThanOrEqual(3);
    expect(item.capabilities.length).toBeLessThanOrEqual(5);
    expect(new Set(item.capabilities).size).toBe(item.capabilities.length);
    expect(Boolean(item.have)).toBe(item.status !== "soon");
  });

  it("mỗi mục có nội dung riêng", () => {
    const problems = HUB_ITEMS.map(({ problem }) => problem);
    const names = HUB_ITEMS.map(({ name }) => name);
    expect(new Set(problems).size).toBe(280);
    expect(new Set(names).size).toBe(280);
  });

  it("chức năng liên quan đều đang dùng được và có trang", () => {
    for (const { id, related } of HUB_ITEMS)
      for (const key of related) {
        expect(getFeature(key).status, `${id} ${key}`).toBe("ready");
        expect(getFeature(key).route, `${id} ${key}`).toBeTruthy();
      }
  });

  it("trang Soon có địa chỉ riêng và ít nhất một mục liên quan", () => {
    const pages = HUB_ITEMS.flatMap((item) =>
      item.placement === "page" ? [item] : [],
    );
    expect(new Set(pages.map(({ route }) => route)).size).toBe(pages.length);
    for (const { id, related } of pages)
      expect(related.length, id).toBeGreaterThan(0);
  });

  it("nhóm L chỉ có ở lộ trình quản trị", () => {
    for (const item of HUB_ITEMS.filter(({ group }) => group === "L"))
      expect(["roadmap", "live"], item.id).toContain(item.placement);
  });
});

describe("nhóm, khu và kỹ năng", () => {
  it("tám khu chứa mỗi nhóm đúng một lần", () => {
    expect(HUB_ZONES).toHaveLength(8);
    expect(HUB_ZONES.flatMap(({ groups }) => groups).sort()).toEqual(codes);
  });

  it("địa chỉ nhóm không trùng", () => {
    const slugs = Object.values(HUB_GROUPS).map(({ slug }) => slug);
    expect(new Set(slugs).size).toBe(codes.length);
  });

  it("bảng kỹ năng chỉ dùng mã có thật", () => {
    const used = SKILL_MAP.flatMap(({ levels }) => levels.flat());
    expect(used.filter((id) => !ids.has(id))).toEqual([]);
  });
});

describe("mục Soon cũ", () => {
  const old = FEATURES.filter(({ status }) => status === "soon");

  it("đều chỉ tới mã có thật trong danh mục", () => {
    for (const { key, codes: list = [] } of old) {
      expect(list.length, key).toBeGreaterThan(0);
      expect(
        list.filter((id) => !ids.has(id)),
        key,
      ).toEqual([]);
    }
  });
});

describe("nơi hiện mục Soon", () => {
  const files = Object.values(
    import.meta.glob<string>("../../**/*.tsx", {
      query: "?raw",
      import: "default",
      eager: true,
    }),
  ).join("\n");

  it.each(places)("%s", (place) => {
    const declared = HUB_ITEMS.filter(
      (item) => item.placement === "inline" && item.place === place,
    );
    expect(declared.length).toBeGreaterThan(0);
    // Khung chỉ được gắn khi còn mục để hiện, mục còn lại do nút cũ giới thiệu
    expect(files.includes(`<SoonShelf place="${place}"`)).toBe(
      soonOfPlace(place).length > 0,
    );
    for (const key of PLACES[place].old)
      expect(files, key).toContain(`feature="${key}"`);
  });
});

describe("ẩn hiện và lọc", () => {
  it("khách không thấy mục Soon cũ, người đã đăng nhập thì thấy", () => {
    const recovery = getFeature("auth-recovery");
    expect(canSee(recovery, ["guest"])).toBe(false);
    expect(canSee(getFeature("media"), ["user"])).toBe(true);
    expect(canSee(getFeature("home"), ["guest"])).toBe(true);
  });

  it("mục quản trị không lọt ra khu người dùng", () => {
    const shown = HUB_ITEMS.filter((item) => canSeeItem(item, ["user"]));
    expect(shown.some(({ area }) => area === "admin")).toBe(false);
  });

  it("tìm không dấu và kết hợp nhiều bộ lọc", () => {
    const found = filterHub(HUB_ITEMS, { ...ALL, query: "che do doc" });
    expect(found.map(({ id }) => id)).toContain("M01");
    const partial = filterHub(HUB_ITEMS, {
      ...ALL,
      group: "M",
      status: "partial",
      level: 1,
    });
    expect(partial.length).toBeGreaterThan(0);
    for (const item of partial)
      expect([item.group, item.status, item.level]).toEqual([
        "M",
        "partial",
        1,
      ]);
    expect(filterHub(HUB_ITEMS, ALL)).toHaveLength(280);
  });
});
