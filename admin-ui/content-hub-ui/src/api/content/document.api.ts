import type { AxiosProgressEvent } from "axios";
import axiosClient from "../../config/axiosClient";

export interface UserDocument {
  id: string;
  fileName: string;
  contentType: string;
  size: number;
  dateCreated: string;
}

const BASE = "/api/document/me";

export const documentApi = {
  getAll: () => axiosClient.get<UserDocument[]>(BASE),

  upload: (
    file: File,
    onUploadProgress: (event: AxiosProgressEvent) => void,
  ) => {
    const form = new FormData();
    form.append("file", file);
    return axiosClient.post<UserDocument>(BASE, form, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 300000, // mạng chậm vẫn đủ thời gian gửi 10 MB
      onUploadProgress,
    });
  },

  getFile: (id: string) =>
    axiosClient.get<Blob>(`${BASE}/${id}/file`, { responseType: "blob" }),

  rename: (id: string, name: string) =>
    axiosClient.put(`${BASE}/${id}/name`, { name }),

  delete: (id: string) => axiosClient.delete(`${BASE}/${id}`),
};
