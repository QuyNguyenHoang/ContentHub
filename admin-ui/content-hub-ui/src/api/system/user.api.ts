import "../../config/axiosClient";
import axiosClient from "../../config/axiosClient";

export interface UserDto {
  id: string;
  userId: number;
  firstName: string;
  lastName: string;
  fullName: string;
  isActive: boolean;
  dateCreated: string;
  dob?: string | null;
  avatar?: string | null;
  lastLoginDate?: string | null;
  userName: string;
  email: string;
  emailConfirmed: boolean;
  totalPost: number;
  isAdmin: boolean;
}
export interface UserRequest {
  firstName: string;
  lastName: string;
  dob?: string | null;
  avatar?: string | null;
}
export interface PagedResult<T> {
  results: T[];
  currentPage: number;
  pageSize: number;
  rowCount: number;
  pageCount: number;
  totalCount: number;
}
export interface ApiResponse<T> {
  isSuccess: boolean;
  message: string;
  data?: T[];
}
export interface UpdateUserDto {
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
  dob?: string | null;
  avatar?: string | null;
}
export const userApi = {
  getUserPaging: (params?: {
    keyword?: string;
    filter?: string;
    pageNumber: number;
    pageSize: number;
  }) => axiosClient.get<PagedResult<UserDto>>("/api/users/paging", { params }),
  updateUser: (id: string, data: UpdateUserDto) => {
    return axiosClient.put<ApiResponse<UserDto>>(`/api/users/${id}`, data);
  },
  /** isSoftDelete: true là khoá tài khoản, false là xoá hẳn. */
  deleteUsers: (ids: string[], isSoftDelete: boolean) =>
    axiosClient.delete<{ isSuccess: boolean; message: string; data: number }>(
      "/api/users",
      { data: { ids, isSoftDelete } },
    ),
  getById: (id: string) => axiosClient.get<UserDto>(`/api/users/${id}`),
  update: (id: string, data: UserRequest) =>
    axiosClient.put<UserDto>(`/api/users/${id}`, data),
};
