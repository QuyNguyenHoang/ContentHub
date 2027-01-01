import axiosClient from "../../config/axiosClient";

export interface PostResponse {
  id: string;
  name: string;
  status: string;
  slug: string;
  isPaid: boolean;
  isDeleted: boolean;
  content?: string;
  source?: string;
  tags?: string;
  viewCount: number;
  description?: string;
  dateCreated: string;
  dateModified?: string;
  categoryName: string;
  authorName: string;
  authorAvatar?: string;
  coverImage?: string;
  commentCount: number;
  listTag?: Tag[];
}
export interface PostDetailResponse {
  id: string;
  name: string;
  slug: string;
  description: string;

  content: string;
  source: string;
  tags: string;

  seoKeywords?: string | null;
  seoDescription?: string | null;

  thumbnail?: string | null;

  viewCount: number;
  royaltyAmount: number;

  status: string | null;
  isPaid: boolean;

  categorySlug?: string | null;
  categoryName?: string | null;

  listTag: Tag[];
  coverImage?: string;
  authorName: string;
  authorAvatar?: string | null;

  dateCreated: string;
  dateModified?: string | null;
  paidDate?: string | null;
  isDeleted: boolean;
  authorUserId: string;
  commentCount: number;
}
export interface Tag {
  id: string;
  name: string;
  slug: string;
}
export interface Series {
  id: string;
  name: string;
}
export interface PagedResponse<T> {
  results: T;
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  pageCount: number;
}

export interface CreatePostRequest {
  coverImageId?: string;
  coverImageUrl?: string;
  name: string;
  description?: string;
  content?: string;
  source?: string;
  tags?: string;
  isPaid: boolean;
  royaltyAmount: number;
  status: number;
  authorUserId: string;
}

export const postApi = {
  //Get list post deleted
  listPostDeleted: (params?: {
    keyword: string | null;
    filter: string | null;
    pageNumber: number;
    pageSize: number;
  }) => {
    return axiosClient.get<PagedResponse<PostResponse[]>>(
      "/admin/api/posts/list-posts-deleted",
      { params },
    );
  },
  //Increase View Count
  postIncreaseViewCount: (postId: string) => {
    return axiosClient.post(`/admin/api/posts/increase_view/${postId}`);
  },
  //Get Post by View Count
  getPostByViewCount: () => {
    return axiosClient.get<PostResponse[]>(
      "/admin/api/posts/post_by_view_count",
    );
  },
  //Restore deleted post
  restoreDeletedPost: (ids: string[]) => {
    return axiosClient.patch("/admin/api/posts/restore-deleted-post", ids);
  },
  //Total posts
  totalPosts: () => {
    return axiosClient.get<number>("/admin/api/posts/total-posts");
  },
  // Approve post
  approvePost: (postId: string) => {
    return axiosClient.post(`/admin/api/posts/${postId}/approve`);
  },
  //Reaject Post
  rejectPost: (postId: string, note: string) => {
    return axiosClient.post(`/admin/api/posts/${postId}/reject`, { note });
  },
  // Đổi sang trạng thái bất kỳ. currentStatus để máy chủ chặn khi người khác vừa đổi
  changeStatus: (
    postId: string,
    data: { status: string; currentStatus: string | null; note?: string },
  ) => axiosClient.put(`/admin/api/posts/${postId}/status`, data),

  postByUser: (userId: string) =>
    axiosClient.get("/admin/api/posts/post-by-user", {
      params: { userId },
    }),
  getSeriesDropdown: () => axiosClient.get<Series[]>("/api/series/dropdown"),
  getPost: (
    keyword: string,
    filter: string,
    pageNumber: number,
    pageSize: number,
    isAdmin: boolean,
  ) =>
    axiosClient.get<PagedResponse<PostResponse[]>>("/admin/api/posts", {
      params: { keyword, filter, pageNumber, pageSize, isAdmin },
    }),
  getPostByAdmin: (
    keyword: string,
    filter: string,
    pageNumber: number,
    pageSize: number,
    isAdmin: boolean,
  ) =>
    axiosClient.get<PagedResponse<PostResponse[]>>("/admin/api/posts", {
      params: { keyword, filter, pageNumber, pageSize, isAdmin },
    }),
  getById: (id: string) =>
    axiosClient.get<PostDetailResponse>(`/admin/api/posts/${id}`),

  create: (data: CreatePostRequest) =>
    axiosClient.post("/admin/api/posts/new", data),

  update: (id: string, data: CreatePostRequest) =>
    axiosClient.put(`/admin/api/posts/${id}`, data),

  delete: (id: string) => axiosClient.delete(`/admin/api/posts/${id}`),
  // isSoftDelete: true đưa vào thùng rác, false xoá hẳn khỏi máy chủ
  deletePosts: (ids: string[], isSoftDelete: boolean) =>
    axiosClient.delete("/admin/api/posts", {
      data: ids,
      params: { isSoftDelete },
    }),
  uploadMedia: (file: File, type: string) => {
    const formData = new FormData();
    formData.append("file", file);

    return axiosClient.post<{ path: string }>(
      `/api/media?type=${type}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
  },
};
