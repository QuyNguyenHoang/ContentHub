import type { PortfolioProject } from "../../api/content/portfolio.api";
import { createLocalStore } from "../../services/localStore";

export const STATUSES = {
  done: "Hoàn thành",
  active: "Đang làm",
  paused: "Tạm dừng",
} as const;

export const STORY = {
  context: { label: "Bối cảnh", hint: "Dự án ra đời vì sao, cho ai dùng?" },
  problem: { label: "Vấn đề", hint: "Việc khó nhất cần giải quyết là gì?" },
  solution: { label: "Giải pháp", hint: "Bạn đã chọn cách nào và vì sao?" },
  architecture: { label: "Kiến trúc", hint: "Các phần chính và cách nối." },
  result: { label: "Kết quả", hint: "Có con số thật thì ghi vào." },
  difficulty: { label: "Khó khăn", hint: "Điều không như dự tính." },
  lesson: { label: "Bài học", hint: "Lần sau bạn sẽ làm khác đi thế nào?" },
} as const;

export type StoryKey = keyof typeof STORY;
export const STORY_KEYS = Object.keys(STORY) as StoryKey[];

export interface ProjectDetail extends Record<StoryKey, string> {
  kind: string;
  year: string;
  status: keyof typeof STATUSES;
  members: string;
  demoUrl: string;
  imageUrl: string;
}

export const EMPTY_DETAIL: ProjectDetail = {
  kind: "",
  year: "",
  status: "done",
  members: "",
  demoUrl: "",
  imageUrl: "",
  context: "",
  problem: "",
  solution: "",
  architecture: "",
  result: "",
  difficulty: "",
  lesson: "",
};

const isDetail = (value: unknown): value is ProjectDetail => {
  const detail = value as ProjectDetail | null;
  return (
    detail !== null &&
    typeof detail === "object" &&
    Object.keys(EMPTY_DETAIL).every(
      (key) => typeof detail[key as keyof ProjectDetail] === "string",
    ) &&
    Object.hasOwn(STATUSES, detail.status)
  );
};

type Details = Record<string, ProjectDetail>;

/** Phần kể chi tiết, theo tên dự án. Máy chủ chưa có chỗ lưu nên nằm ở trình duyệt. */
export const detailStore = createLocalStore<Details>(
  "project-details",
  {},
  (value): value is Details =>
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(isDetail),
  { perUser: true },
);

export interface Project extends PortfolioProject, ProjectDetail {
  slug: string;
  tech: string[];
}

export const toSlug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const splitTech = (text: string | null) => [
  ...new Set(
    (text ?? "")
      .split(/[,;\n]/)
      .map((item) => item.trim())
      .filter(Boolean),
  ),
];

/** Ghép dự án trong hồ sơ với phần kể chi tiết. Tên trùng nhau vẫn có địa chỉ riêng. */
export const joinProjects = (
  projects: PortfolioProject[],
  details: Details,
): Project[] => {
  const used = new Map<string, number>();
  return projects.map((project) => {
    const base = toSlug(project.name) || "du-an";
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    return {
      ...EMPTY_DETAIL,
      ...(Object.hasOwn(details, project.name) ? details[project.name] : {}),
      ...project,
      slug: count > 1 ? `${base}-${count}` : base,
      tech: splitTech(project.technologies),
    };
  });
};

/** Chi tiết không còn dự án nào mang tên đó, thường do đổi tên trong hồ sơ. */
export const findLost = (projects: PortfolioProject[], details: Details) =>
  Object.keys(details).filter((name) =>
    projects.every((project) => project.name !== name),
  );

export interface ProjectFilter {
  tech: string;
  kind: string;
  year: string;
  status: string;
}

/** Ô lọc trống nghĩa là lấy tất cả. */
export const filterProjects = (projects: Project[], filter: ProjectFilter) =>
  projects.filter(
    (project) =>
      (!filter.tech || project.tech.includes(filter.tech)) &&
      (!filter.kind || project.kind === filter.kind) &&
      (!filter.year || project.year === filter.year) &&
      (!filter.status || project.status === filter.status),
  );

/** Nhóm theo năm, năm mới ở trên, dự án chưa ghi năm ở cuối. */
export const groupByYear = (projects: Project[]) => {
  const groups = new Map<string, Project[]>();
  for (const project of projects)
    groups.set(project.year, [...(groups.get(project.year) ?? []), project]);
  return [...groups].sort(([a], [b]) => b.localeCompare(a));
};

/** Dự án dùng chung nhiều công nghệ nhất. */
export const findRelated = (projects: Project[], current: Project) =>
  projects
    .filter(({ slug }) => slug !== current.slug)
    .map((project) => ({
      project,
      shared: project.tech.filter((tech) => current.tech.includes(tech)).length,
    }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared)
    .slice(0, 3)
    .map(({ project }) => project);

export const readRepo = (url: string | null) =>
  /^https?:\/\/(?:www\.)?github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/i.exec(
    url?.trim() ?? "",
  )?.[1] ?? null;
