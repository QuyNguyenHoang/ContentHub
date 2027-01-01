import { categoryApi } from "../../api/content/category.api";
import { postApi, type PostResponse } from "../../api/content/post.api";
import { seriesApi } from "../../api/content/series.api";
import { tagApi } from "../../api/content/tag.api";
import { userApi, type UserDto } from "../../api/system/user.api";
import { formatDateTime } from "../../components/admin/format";
import { POST_STATUS_OPTIONS } from "../content/postStatus";

/* ===== Khoảng thời gian của biểu đồ ===== */
export const PERIODS = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
  { value: "12m", label: "12 months" },
] as const;
export type Period = (typeof PERIODS)[number]["value"];

export interface Bucket {
  label: string;
  value: number;
}

const shortDate = (date: Date) =>
  date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });

/** Mốc bắt đầu của từng cột: theo ngày, theo tuần (90 ngày) hoặc theo tháng. */
const columnStarts = (period: Period) => {
  const now = new Date();
  if (period === "12m")
    return Array.from(
      { length: 12 },
      (_, i) => new Date(now.getFullYear(), now.getMonth() - 11 + i, 1),
    );
  const [count, step] = { "7d": [7, 1], "30d": [30, 1], "90d": [13, 7] }[
    period
  ];
  return Array.from(
    { length: count },
    (_, i) =>
      new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - (count - i) * step + 1,
      ),
  );
};

export const toBuckets = (dates: string[], period: Period): Bucket[] => {
  const starts = columnStarts(period);
  const times = dates.map((date) => new Date(date).getTime());
  return starts.map((start, i) => {
    const end = starts[i + 1] ?? new Date(8.64e15);
    const last = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1);
    return {
      label:
        period === "12m"
          ? `${start.getMonth() + 1}/${start.getFullYear()}`
          : period === "90d"
            ? `${shortDate(start)} – ${shortDate(starts[i + 1] ? last : new Date())}`
            : shortDate(start),
      value: times.filter((t) => t >= start.getTime() && t < end.getTime())
        .length,
    };
  });
};

/* ===== Tải bài và tài khoản mới trong khoảng ===== */
const PAGE_SIZE = 50;
const MAX_PAGES = 10;

export interface Recent<T> {
  items: T[];
  /** false khi có quá nhiều dòng nên chỉ lấy được phần mới nhất. */
  complete: boolean;
}

/** Danh sách xếp mới nhất trước, nên dừng ngay khi gặp dòng cũ hơn khoảng đang xem. */
const loadSince = async <T extends { id: string; dateCreated: string }>(
  period: Period,
  getPage: (page: number) => Promise<{ results: T[]; pageCount: number }>,
): Promise<Recent<T>> => {
  const from = columnStarts(period)[0].getTime();
  // Có dòng mới thêm giữa hai lần tải thì dòng cũ bị đẩy sang trang sau, nên lọc trùng theo mã
  const found = new Map<string, T>();
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { results, pageCount } = await getPage(page);
    const inside = results.filter(
      ({ dateCreated }) => new Date(dateCreated).getTime() >= from,
    );
    for (const item of inside) found.set(item.id, item);
    if (inside.length < results.length || page >= pageCount)
      return { items: [...found.values()], complete: true };
  }
  return { items: [...found.values()], complete: false };
};

export const loadRecentPosts = (period: Period) =>
  loadSince<PostResponse>(
    period,
    async (page) =>
      (await postApi.getPostByAdmin("", "", page, PAGE_SIZE, true)).data,
  );

export const loadRecentUsers = (period: Period) =>
  loadSince<UserDto>(period, async (page) => {
    const { data } = await userApi.getUserPaging({
      filter: "new_user",
      pageNumber: page,
      pageSize: PAGE_SIZE,
    });
    return data;
  });

/** Người mới nhất trước; máy chủ xếp lại theo mã số trong từng trang. */
export const loadNewestUsers = async () => {
  const { data } = await userApi.getUserPaging({
    filter: "new_user",
    pageNumber: 1,
    pageSize: 5,
  });
  return [...data.results].sort((a, b) =>
    b.dateCreated.localeCompare(a.dateCreated),
  );
};

/* ===== Đếm số lượng ===== */
/** Mỗi trang một dòng thì số trang chính là số dòng. */
const ONE = { pageNumber: 1, pageSize: 1 };

export const loadStatusCounts = () =>
  Promise.all(
    POST_STATUS_OPTIONS.map(async (status) => ({
      status,
      count: (await postApi.getPostByAdmin("", status, 1, 1, true)).data
        .pageCount,
    })),
  );

export const loadPendingPosts = async () =>
  (await postApi.getPostByAdmin("", "Pending", 1, 5, true)).data.results;

export const loadLibrary = async () => {
  const sources = [
    { name: "Categories", to: "/admin/categories", get: categoryApi.count },
    {
      name: "Series",
      to: "/admin/series",
      get: async () => (await seriesApi.getPaging(ONE)).data.pageCount,
    },
    {
      name: "Tags",
      to: "/admin/tags",
      get: async () => (await tagApi.getPaging(ONE)).data.pageCount,
    },
    {
      name: "Posts in recycle bin",
      to: "/admin/posts?bin=open",
      get: async () =>
        (await postApi.listPostDeleted({ keyword: "", filter: "", ...ONE }))
          .data.pageCount,
    },
    {
      name: "Blocked users",
      to: "/admin/users?show=not_active",
      get: async () =>
        (await userApi.getUserPaging({ filter: "not_active", ...ONE })).data
          .pageCount,
    },
  ];
  const counts = await Promise.allSettled(sources.map(({ get }) => get()));
  if (counts.every(({ status }) => status === "rejected"))
    throw new Error("No count could be loaded");
  return sources.map(({ name, to }, i) => {
    const count = counts[i];
    return {
      name,
      to,
      count: count.status === "fulfilled" ? count.value : null,
    };
  });
};

/* ===== Tổng hợp từ các bài trong khoảng ===== */
export const mostDiscussed = (posts: PostResponse[]) =>
  posts
    .filter(({ commentCount }) => commentCount > 0)
    .sort((a, b) => b.commentCount - a.commentCount)
    .slice(0, 5);

export const popularTags = (posts: PostResponse[]) => {
  const counts = new Map<string, number>();
  for (const { listTag } of posts)
    for (const { name } of listTag ?? [])
      counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, value]) => ({ key: name, label: `#${name}`, value }));
};

/* ===== Xuất tệp ===== */
/** Ô bắt đầu bằng = + - @ sẽ bị Excel hiểu là công thức, nên chặn bằng dấu nháy. */
const toCell = (value: string | number) => {
  const text = String(value);
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

export const downloadPosts = (posts: PostResponse[], period: Period) => {
  const rows = [
    ["Title", "Author", "Status", "Access", "Tags", "Comments", "Created"],
    ...posts.map((post) => [
      post.name,
      post.authorName ?? "",
      post.status,
      post.isPaid ? "Paid" : "Free",
      post.listTag?.map(({ name }) => name).join(", ") ?? "",
      post.commentCount ?? 0,
      formatDateTime(post.dateCreated),
    ]),
  ];
  // Ký tự đầu tệp giúp Excel đọc đúng tiếng Việt
  const text =
    "\uFEFF" + rows.map((row) => row.map(toCell).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `posts-${period}-${new Date().toLocaleDateString("en-CA")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};
