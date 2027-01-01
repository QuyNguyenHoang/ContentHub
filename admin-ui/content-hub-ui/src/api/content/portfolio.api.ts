import type { AxiosProgressEvent } from "axios";
import axiosClient from "../../config/axiosClient";
import { withSession } from "../auth/withSession";

export type SkillLevel = "Beginner" | "Intermediate" | "Advanced" | "Expert";

export interface PortfolioSkill {
  name: string;
  level: SkillLevel;
}

/** Tháng có dạng "YYYY-MM". endMonth trống nghĩa là đang tiếp tục. */
export interface PortfolioExperience {
  position: string;
  company: string;
  startMonth: string;
  endMonth: string | null;
  description: string | null;
}

export interface PortfolioEducation {
  school: string;
  degree: string | null;
  startMonth: string;
  endMonth: string | null;
  description: string | null;
}

export interface PortfolioProject {
  name: string;
  role: string | null;
  url: string | null;
  technologies: string | null;
  description: string | null;
}

export interface PortfolioRequest {
  fullName: string;
  headline: string | null;
  summary: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  website: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  openToWork: boolean;
  skills: PortfolioSkill[];
  experiences: PortfolioExperience[];
  educations: PortfolioEducation[];
  projects: PortfolioProject[];
}

export interface PortfolioCv {
  id: string;
  fileName: string;
  contentType: string;
  size: number;
  isPrimary: boolean;
  dateCreated: string;
}

export interface PortfolioResponse extends PortfolioRequest {
  avatar: string | null;
  dateModified: string | null;
  cvs: PortfolioCv[];
}

const BASE = "/api/portfolio/me";

export const portfolioApi = {
  get: () => withSession(() => axiosClient.get<PortfolioResponse>(BASE)),

  save: (data: PortfolioRequest) =>
    withSession(() => axiosClient.put<PortfolioResponse>(BASE, data)),

  uploadCv: (
    file: File,
    onUploadProgress: (event: AxiosProgressEvent) => void,
  ) => {
    const form = new FormData();
    form.append("file", file);
    return withSession(() =>
      axiosClient.post<PortfolioCv>(`${BASE}/cvs`, form, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 180000, // mạng chậm vẫn đủ thời gian gửi 5 MB
        onUploadProgress,
      }),
    );
  },

  getCvFile: (id: string) =>
    withSession(() =>
      axiosClient.get<Blob>(`${BASE}/cvs/${id}/file`, {
        responseType: "blob",
        timeout: 180000,
      }),
    ),

  renameCv: (id: string, name: string) =>
    withSession(() => axiosClient.put(`${BASE}/cvs/${id}/name`, { name })),

  setPrimaryCv: (id: string) =>
    withSession(() => axiosClient.put(`${BASE}/cvs/${id}/primary`)),

  deleteCv: (id: string) =>
    withSession(() => axiosClient.delete(`${BASE}/cvs/${id}`)),
};
