import { describe, expect, it } from "vitest";
import {
  canUse,
  FEATURES,
  filterFeatures,
  findByPath,
  getFeature,
  GROUPS,
  matchesText,
  readRoles,
  soonPages,
  USER_MENU,
  userMenu,
} from "./index";

describe("khai báo chức năng", () => {
  it("không trùng mã hoặc địa chỉ", () => {
    const keys = FEATURES.map(({ key }) => key);
    const routes = FEATURES.flatMap(({ route }) => route ?? []);
    expect(new Set(keys).size).toBe(keys.length);
    expect(new Set(routes).size).toBe(routes.length);
  });

  it("có mục cho đủ 20 nhóm", () => {
    for (const group of Object.keys(GROUPS))
      expect(FEATURES.some((feature) => feature.group === group)).toBe(true);
  });

  it("trang Soon có từ 3 đến 5 điểm giới thiệu", () => {
    for (const { key, route, status, bullets = [] } of FEATURES)
      if (route && status === "soon") {
        expect(bullets.length, key).toBeGreaterThanOrEqual(3);
        expect(bullets.length, key).toBeLessThanOrEqual(5);
      }
  });

  it("menu chỉ chứa mục có trang, và không sót mục nào", () => {
    const inMenu = USER_MENU.flatMap(({ keys }) => keys);
    for (const key of inMenu) expect(getFeature(key).route, key).toBeTruthy();
    const declared = FEATURES.filter(({ menu }) => menu === "user");
    expect([...inMenu].sort()).toEqual(declared.map(({ key }) => key).sort());
  });

  it("mục quản trị có tên tiếng Anh", () => {
    for (const { group, en, key } of FEATURES)
      if (group === "admin") expect(en, key).toBeTruthy();
  });
});

describe("phân quyền hiển thị", () => {
  it("đọc vai trò trong token", () => {
    expect(readRoles("admin;user")).toEqual(["admin", "user"]);
    expect(readRoles(undefined)).toEqual(["guest"]);
    expect(readRoles("lạ")).toEqual(["guest"]);
  });

  it("người thường không thấy mục quản trị", () => {
    const admin = getFeature("admin-users");
    expect(canUse(admin, ["user"])).toBe(false);
    expect(canUse(admin, ["admin"])).toBe(true);
  });

  it("khách chỉ thấy mục mở cho mọi người", () => {
    const keys = userMenu(["guest"]).flatMap(({ items }) =>
      items.map(({ key }) => key),
    );
    expect(keys).toEqual(["home", "roadmap"]);
  });

  it("chia trang Soon theo việc cần đăng nhập, không lặp", () => {
    const open = soonPages(false).map(({ key }) => key);
    const locked = soonPages(true).map(({ key }) => key);
    expect(open).toContain("auth-recovery");
    expect(locked).toContain("media");
    expect(open.filter((key) => locked.includes(key))).toEqual([]);
  });
});

describe("tìm trang theo địa chỉ", () => {
  it.each([
    ["/", "home"],
    ["/posts/bai-viet-1", "posts"],
    ["/admin", "admin-home"],
    ["/admin/posts/", "admin-posts"],
    ["/my-post", "my-posts"],
  ])("%s", (path, key) => expect(findByPath(path)?.key).toBe(key));

  it("địa chỉ lạ thì không có trang", () =>
    expect(findByPath("/khong-co")).toBeUndefined());
});

describe("lọc và tìm", () => {
  it("không phân biệt dấu", () => {
    expect(matchesText("Đã lưu, ghi chú", "da luu")).toBe(true);
    expect(matchesText("Ghi chú", "lịch")).toBe(false);
    expect(matchesText("Ghi chú", "  ")).toBe(true);
  });

  it("kết hợp nhóm, trạng thái và từ khóa", () => {
    const result = filterFeatures(FEATURES, {
      group: "notes",
      status: "all",
      query: "doan code",
    });
    expect(result.map(({ key }) => key)).toEqual(["notes"]);
  });
});

it("mọi mã chức năng dùng trong trang đều có trong danh sách", () => {
  const files = import.meta.glob<string>("../../**/*.tsx", {
    query: "?raw",
    import: "default",
    eager: true,
  });
  const used = Object.values(files).flatMap((code) =>
    [...code.matchAll(/<SoonButton\s+feature="([^"]+)"/g)].map(
      (match) => match[1],
    ),
  );
  const known = new Set(FEATURES.map(({ key }) => key));
  expect(used.length).toBeGreaterThan(0);
  expect(used.filter((key) => !known.has(key))).toEqual([]);
});
