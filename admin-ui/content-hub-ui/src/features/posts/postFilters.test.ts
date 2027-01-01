import { describe, expect, it } from "vitest";
import type { PostResponse } from "../../api/content/post.api";
import {
  activeFilters,
  applyFilters,
  listOptions,
  needsAllPosts,
  readFilters,
  splitMatches,
  type PostItem,
} from "./postFilters";

const item = (name: string, part: Partial<PostItem> = {}, views = 0) =>
  ({
    post: {
      id: name,
      name,
      authorName: "An",
      viewCount: views,
      commentCount: 0,
      dateCreated: `${part.day ?? "2026-12-01"}T08:00:00`,
    } as PostResponse,
    cover: "",
    excerpt: "",
    text: "",
    minutes: 3,
    category: "",
    tags: [],
    day: "2026-12-01",
    ...part,
  }) satisfies PostItem;

const items = [
  item("Tối ưu truy vấn", { tags: ["sql"], day: "2026-12-05" }, 10),
  item("Học React", { category: "Frontend", minutes: 7 }, 50),
  item("Docker căn bản", { text: "chạy container", minutes: 15 }, 30),
];
const names = (query: string) =>
  applyFilters(items, readFilters(new URLSearchParams(query))).map(
    ({ post }) => post.name,
  );

describe("lọc bài viết", () => {
  it("bỏ qua giá trị lạ trên địa chỉ", () => {
    const filters = readFilters(
      new URLSearchParams("sort=toString&view=x&from=hôm-nay&length=short"),
    );
    expect(filters).toMatchObject({
      sort: "newest",
      view: "list",
      from: "",
      length: "short",
    });
  });

  it("tìm không dấu trong tên và nội dung", () => {
    expect(names("q=toi uu")).toEqual(["Tối ưu truy vấn"]);
    expect(names("q=CHAY container")).toEqual(["Docker căn bản"]);
  });

  it("kết hợp nhiều điều kiện", () => {
    expect(names("category=Frontend&length=medium")).toEqual(["Học React"]);
    expect(names("category=Frontend&length=long")).toEqual([]);
    expect(names("from=2026-12-02&to=2026-12-05")).toEqual(["Tối ưu truy vấn"]);
    expect(names("tag=sql&author=An")).toEqual(["Tối ưu truy vấn"]);
  });

  it("sắp xếp", () => {
    expect(names("sort=views")[0]).toBe("Học React");
    expect(names("sort=newest")[0]).toBe("Tối ưu truy vấn");
    expect(names("sort=oldest").at(-1)).toBe("Tối ưu truy vấn");
  });

  it("chỉ tải hết bài khi cần", () => {
    const read = (query: string) => readFilters(new URLSearchParams(query));
    expect(needsAllPosts(read("view=grid"))).toBe(false);
    expect(needsAllPosts(read("sort=views"))).toBe(true);
    expect(needsAllPosts(read("tag=sql"))).toBe(true);
    expect(activeFilters(read("q=%20&from=2026-12-02"))).toEqual([
      { key: "from", label: "Từ 02/12/2026" },
    ]);
  });
});

it("danh sách chọn không lặp và bỏ giá trị trống", () =>
  expect(listOptions(["b", "", "a", "b"])).toEqual(["a", "b"]));

describe("tô sáng từ khóa", () => {
  const hits = (text: string, query: string) =>
    splitMatches(text, query)
      .filter(({ hit }) => hit)
      .map(({ text: part }) => part);

  it("giữ nguyên dấu trong câu gốc", () => {
    expect(hits("Tối ưu truy vấn, tối giản", "toi")).toEqual(["Tối", "tối"]);
    expect(hits("Đăng bài", "dang")).toEqual(["Đăng"]);
  });

  it("ghép lại đúng câu gốc", () => {
    const text = "Học React 😀 cùng nhau";
    const joined = splitMatches(text, "react nhau")
      .map((part) => part.text)
      .join("");
    expect(joined).toBe(text);
  });

  it("không có từ khóa thì không tô", () =>
    expect(splitMatches("abc", " ")).toEqual([{ text: "abc", hit: false }]));
});
