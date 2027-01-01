import { describe, expect, it } from "vitest";
import {
  EMPTY_DETAIL,
  filterProjects,
  findLost,
  findRelated,
  groupByYear,
  joinProjects,
  readRepo,
} from "./projectStore";

const base = (name: string, technologies: string) => ({
  name,
  technologies,
  role: null,
  url: null,
  description: null,
});
const list = [
  base("Cửa hàng Đồ cũ", "React, .NET"),
  base("Cửa hàng đồ cũ", "React"),
  base("Blog", "Vue"),
];
const details = {
  Blog: { ...EMPTY_DETAIL, year: "2026", kind: "Web" },
  "Tên cũ": EMPTY_DETAIL,
};
const projects = joinProjects(list, details);
const ALL = { tech: "", kind: "", year: "", status: "" };

describe("dự án", () => {
  it("địa chỉ không trùng nhau", () =>
    expect(projects.map(({ slug }) => slug)).toEqual([
      "cua-hang-do-cu",
      "cua-hang-do-cu-2",
      "blog",
    ]));

  it("ghép phần kể chi tiết và tìm phần bị mất chủ", () => {
    expect(projects[2].year).toBe("2026");
    expect(projects[2].name).toBe("Blog");
    expect(findLost(list, details)).toEqual(["Tên cũ"]);
  });

  it("lọc kết hợp", () => {
    expect(filterProjects(projects, ALL)).toHaveLength(3);
    expect(filterProjects(projects, { ...ALL, tech: "React" })).toHaveLength(2);
    expect(
      filterProjects(projects, { ...ALL, tech: "React", year: "2026" }),
    ).toHaveLength(0);
  });

  it("nhóm theo năm, chưa ghi năm ở cuối", () =>
    expect(groupByYear(projects).map(([year]) => year)).toEqual(["2026", ""]));

  it("dự án liên quan", () =>
    expect(findRelated(projects, projects[0])).toEqual([projects[1]]));

  it("đọc kho GitHub", () => {
    expect(readRepo("https://github.com/a/b.git")).toBe("a/b");
    expect(readRepo("https://github.com/a")).toBeNull();
    expect(readRepo("https://evil.com/github.com/a/b")).toBeNull();
  });
});
