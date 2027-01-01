import axiosClient from "../../config/axiosClient";

export interface TagRequest {
  name: string;
  slug?: string;
}

export interface TagResponse {
  id: string;
  name: string;
  slug: string;
}
export interface TagList {
  id: string;
  name: string;
}
export interface PagedResult<T> {
  results: T[];
  currentPage: number;
  pageSize: number;
  rowCount: number;
  pageCount: number;
}

export const tagApi = {
  // GET PAGING
  getPaging: (params?: {
    keyword?: string;
    pageNumber?: number;
    pageSize?: number;
    pageCount?: number;
  }) => axiosClient.get<PagedResult<TagResponse>>("/api/tags/all", { params }),

  // GET DROPDOWN
  getDropdown: () => axiosClient.get<TagList[]>("/api/tags/dropdown"),

  // CREATE
  create: (data: TagRequest) =>
    axiosClient.post<TagResponse>("/api/tags/create", data),

  // UPDATE
  update: (id: string, data: TagRequest) =>
    axiosClient.put<TagResponse>(`/api/tags/update/${id}`, data),

  // DELETE MULTIPLE
  // Máy chủ đọc danh sách id trên địa chỉ (?ids=a&ids=b), không đọc trong thân yêu cầu
  delete: (ids: string[]) =>
    axiosClient.delete("/api/tags", {
      params: new URLSearchParams(ids.map((id) => ["ids", id])),
    }),

  // GET BY SLUG
  getBySlug: (slug: string) =>
    axiosClient.get<TagResponse>(`/api/tags/slug/${slug}`),
  //GET BY ID
  getById: (id: string) => axiosClient.get<TagResponse>(`/api/tags/${id}`),
};
