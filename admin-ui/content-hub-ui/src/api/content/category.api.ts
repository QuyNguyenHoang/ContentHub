import axiosClient from "../../config/axiosClient";
import type { PagedResult } from "./tag.api";

export interface CategoryRequest {
  name: string;
  slug: string;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number | null;
}

export interface CategoryResponse extends CategoryRequest {
  id: string;
  dateCreated?: string | null;
  dateModified?: string | null;
}

const PAGE_SIZE = 100;

const getPage = (pageNumber: number) =>
  axiosClient.get<PagedResult<CategoryResponse>>("/api/categories/all", {
    params: { pageNumber, pageSize: PAGE_SIZE },
  });

export const categoryApi = {
  /** Lấy hết mọi trang, vì cây danh mục cần đủ cả mục cha lẫn mục con. */
  getAll: async (): Promise<CategoryResponse[]> => {
    const first = (await getPage(1)).data;
    const pages = Math.ceil(first.rowCount / PAGE_SIZE);
    const rest = await Promise.all(
      Array.from({ length: Math.max(0, pages - 1) }, (_, i) => getPage(i + 2)),
    );
    return [first, ...rest.map((res) => res.data)].flatMap((p) => p.results);
  },

  count: async () => {
    const { data } = await axiosClient.get<PagedResult<CategoryResponse>>(
      "/api/categories/all",
      { params: { pageNumber: 1, pageSize: 1 } },
    );
    return data.rowCount;
  },

  create: (data: CategoryRequest) =>
    axiosClient.post("/api/categories/create", data),

  update: (id: string, data: CategoryRequest) =>
    axiosClient.put(`/api/categories/update/${id}`, data),

  /** Máy chủ đọc danh sách cần xoá ở phần ?ids=, còn id trên đường dẫn chỉ để khớp địa chỉ. */
  delete: (ids: string[]) =>
    axiosClient.delete(`/api/categories/delete/${ids[0]}`, {
      params: new URLSearchParams(ids.map((id) => ["ids", id])),
    }),
};
