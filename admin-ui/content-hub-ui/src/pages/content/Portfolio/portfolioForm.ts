import { isAxiosError } from "axios";
import type {
  PortfolioRequest,
  PortfolioResponse,
  SkillLevel,
} from "../../../api/content/portfolio.api";

/* ---------- Dữ liệu trên form: mọi ô chữ đều là chuỗi, không có null ---------- */

export interface ExperienceForm {
  key: number;
  position: string;
  company: string;
  startMonth: string;
  endMonth: string;
  description: string;
}

export interface EducationForm {
  key: number;
  school: string;
  degree: string;
  startMonth: string;
  endMonth: string;
  description: string;
}

export interface ProjectForm {
  key: number;
  name: string;
  role: string;
  url: string;
  technologies: string;
  description: string;
}

export interface PortfolioForm {
  fullName: string;
  headline: string;
  summary: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  githubUrl: string;
  linkedinUrl: string;
  openToWork: boolean;
  skills: { name: string; level: SkillLevel }[];
  experiences: ExperienceForm[];
  educations: EducationForm[];
  projects: ProjectForm[];
}

export const SKILL_LEVELS: SkillLevel[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert",
];

export const LIMITS = {
  skills: 50,
  experiences: 30,
  educations: 20,
  projects: 30,
};

let lastKey = 0;
/** Khóa cho React, không gửi lên server. */
const nextKey = () => ++lastKey;

export const newExperience = (): ExperienceForm => ({
  key: nextKey(),
  position: "",
  company: "",
  startMonth: "",
  endMonth: "",
  description: "",
});

export const newEducation = (): EducationForm => ({
  key: nextKey(),
  school: "",
  degree: "",
  startMonth: "",
  endMonth: "",
  description: "",
});

export const newProject = (): ProjectForm => ({
  key: nextKey(),
  name: "",
  role: "",
  url: "",
  technologies: "",
  description: "",
});

export const toForm = (data: PortfolioResponse): PortfolioForm => ({
  fullName: data.fullName,
  headline: data.headline ?? "",
  summary: data.summary ?? "",
  email: data.email ?? "",
  phone: data.phone ?? "",
  location: data.location ?? "",
  website: data.website ?? "",
  githubUrl: data.githubUrl ?? "",
  linkedinUrl: data.linkedinUrl ?? "",
  openToWork: data.openToWork,
  skills: data.skills,
  experiences: data.experiences.map((item) => ({
    key: nextKey(),
    position: item.position,
    company: item.company,
    startMonth: item.startMonth,
    endMonth: item.endMonth ?? "",
    description: item.description ?? "",
  })),
  educations: data.educations.map((item) => ({
    key: nextKey(),
    school: item.school,
    degree: item.degree ?? "",
    startMonth: item.startMonth,
    endMonth: item.endMonth ?? "",
    description: item.description ?? "",
  })),
  projects: data.projects.map((item) => ({
    key: nextKey(),
    name: item.name,
    role: item.role ?? "",
    url: item.url ?? "",
    technologies: item.technologies ?? "",
    description: item.description ?? "",
  })),
});

export const emptyForm = (): PortfolioForm => ({
  fullName: "",
  headline: "",
  summary: "",
  email: "",
  phone: "",
  location: "",
  website: "",
  githubUrl: "",
  linkedinUrl: "",
  openToWork: false,
  skills: [],
  experiences: [],
  educations: [],
  projects: [],
});

const orNull = (value: string) => value.trim() || null;

export const toRequest = (form: PortfolioForm): PortfolioRequest => ({
  fullName: form.fullName.trim(),
  headline: orNull(form.headline),
  summary: orNull(form.summary),
  email: orNull(form.email),
  phone: orNull(form.phone),
  location: orNull(form.location),
  website: orNull(form.website),
  githubUrl: orNull(form.githubUrl),
  linkedinUrl: orNull(form.linkedinUrl),
  openToWork: form.openToWork,
  skills: form.skills,
  experiences: form.experiences.map((item) => ({
    position: item.position.trim(),
    company: item.company.trim(),
    startMonth: item.startMonth.trim(),
    endMonth: orNull(item.endMonth),
    description: orNull(item.description),
  })),
  educations: form.educations.map((item) => ({
    school: item.school.trim(),
    degree: orNull(item.degree),
    startMonth: item.startMonth.trim(),
    endMonth: orNull(item.endMonth),
    description: orNull(item.description),
  })),
  projects: form.projects.map((item) => ({
    name: item.name.trim(),
    role: orNull(item.role),
    url: orNull(item.url),
    technologies: orNull(item.technologies),
    description: orNull(item.description),
  })),
});

/** "github.com/an" thành "https://github.com/an". */
export const completeUrl = (value: string) => {
  const url = value.trim();
  return url && !/^[a-z][a-z0-9+.-]*:/i.test(url) ? `https://${url}` : url;
};

/** Điền "https://" cho mọi link, phòng khi bấm Enter để lưu mà chưa rời ô nhập. */
export const completeLinks = (form: PortfolioForm): PortfolioForm => ({
  ...form,
  website: completeUrl(form.website),
  githubUrl: completeUrl(form.githubUrl),
  linkedinUrl: completeUrl(form.linkedinUrl),
  projects: form.projects.map((item) => ({
    ...item,
    url: completeUrl(item.url),
  })),
});

/** Hai form có gửi lên server cùng một nội dung không. */
export const sameContent = (a: PortfolioForm, b: PortfolioForm) =>
  JSON.stringify(toRequest(a)) === JSON.stringify(toRequest(b));

/* ---------- Kiểm tra trước khi gửi, cùng quy tắc với UpdatePortfolioRequest.cs ---------- */

/** Khóa là đường dẫn tới ô nhập, ví dụ "experiences[0].endMonth". */
export type FormErrors = Record<string, string>;

const MONTH = /^(19|20)\d{2}-(0[1-9]|1[0-2])$/;
const URL_PATTERN = /^https?:\/\/\S+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+()\-.\s]{6,30}$/;

export const validate = (form: PortfolioForm): FormErrors => {
  const errors: FormErrors = {};

  const required = (path: string, value: string, message: string) => {
    if (!value.trim()) errors[path] = message;
  };
  const url = (path: string, value: string) => {
    if (value.trim() && !URL_PATTERN.test(value.trim()))
      errors[path] = "Enter a link that starts with http:// or https://";
  };
  const period = (
    path: string,
    { startMonth, endMonth }: { startMonth: string; endMonth: string },
  ) => {
    const start = startMonth.trim();
    const end = endMonth.trim();
    if (!start) errors[`${path}.startMonth`] = "Enter the start month";
    else if (!MONTH.test(start))
      errors[`${path}.startMonth`] = "Use the format YYYY-MM";
    if (end && !MONTH.test(end))
      errors[`${path}.endMonth`] = "Use the format YYYY-MM";
    else if (end && start && end < start)
      errors[`${path}.endMonth`] = "End month is before start month";
  };

  required("fullName", form.fullName, "Enter your name");
  if (form.email.trim() && !EMAIL.test(form.email.trim()))
    errors.email = "Enter an email like name@example.com";
  if (form.phone.trim() && !PHONE.test(form.phone.trim()))
    errors.phone = "Use 6 to 30 digits, spaces, +, -, . or ( )";
  url("website", form.website);
  url("githubUrl", form.githubUrl);
  url("linkedinUrl", form.linkedinUrl);

  form.experiences.forEach((item, index) => {
    const path = `experiences[${index}]`;
    required(`${path}.position`, item.position, "Enter your job title");
    required(`${path}.company`, item.company, "Enter the company");
    period(path, item);
  });
  form.educations.forEach((item, index) => {
    const path = `educations[${index}]`;
    required(`${path}.school`, item.school, "Enter the school");
    period(path, item);
  });
  form.projects.forEach((item, index) => {
    const path = `projects[${index}]`;
    required(`${path}.name`, item.name, "Enter the project name");
    url(`${path}.url`, item.url);
  });

  return errors;
};

/* ---------- Lỗi từ server ---------- */

/** "Experiences[0].EndMonth" thành "experiences[0].endMonth" để gắn đúng ô nhập. */
export const readServerErrors = (error: unknown): FormErrors => {
  if (!isAxiosError(error)) return {};
  const errors: unknown = error.response?.data?.errors;
  if (!errors || typeof errors !== "object") return {};

  return Object.fromEntries(
    Object.entries(errors as Record<string, string[]>).map(
      ([path, messages]) => [
        path.replace(/(^|\.)([A-Z])/g, (part) => part.toLowerCase()),
        messages[0],
      ],
    ),
  );
};

export const readMessage = (error: unknown, fallback: string): string => {
  if (!isAxiosError(error)) return fallback;
  if (!error.response)
    return "Could not reach the server. Check your connection and try again.";
  if (error.response.status === 401)
    return "Your session has ended. Sign in again to continue.";
  const message: unknown = error.response.data?.message;
  return error.response.status < 500 && typeof message === "string"
    ? message
    : fallback;
};

/* ---------- Mức độ hoàn thiện ---------- */

export const getChecks = (form: PortfolioForm, cvCount: number) => [
  { label: "Upload a CV", section: "cv", done: cvCount > 0 },
  {
    label: "Add a headline",
    section: "profile",
    done: Boolean(form.headline.trim()),
  },
  {
    label: "Write a summary",
    section: "profile",
    done: Boolean(form.summary.trim()),
  },
  {
    label: "Add an email or phone",
    section: "contact",
    done: Boolean(form.email.trim() || form.phone.trim()),
  },
  {
    label: "Add experience or a project",
    section: "experience",
    done: form.experiences.length + form.projects.length > 0,
  },
  {
    label: "Add education",
    section: "education",
    done: form.educations.length > 0,
  },
  {
    label: "List at least 3 skills",
    section: "skills",
    done: form.skills.length >= 3,
  },
];

const monthFormatter = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const formatMonth = (value: string) =>
  MONTH.test(value) ? monthFormatter.format(new Date(`${value}-01`)) : value;

export const formatPeriod = (startMonth: string, endMonth: string) =>
  startMonth
    ? `${formatMonth(startMonth)} – ${endMonth ? formatMonth(endMonth) : "Now"}`
    : "";

/* ---------- Thời gian làm việc ---------- */

/** Số thứ tự của tháng, để trừ hai tháng cho nhau. Trống là tháng hiện tại. */
const monthIndex = (value: string) => {
  if (!value) {
    const now = new Date();
    return now.getFullYear() * 12 + now.getMonth();
  }
  const [year, month] = value.split("-").map(Number);
  return year * 12 + month - 1;
};

const count = (value: number, unit: string) =>
  value > 0 ? `${value} ${unit}${value === 1 ? "" : "s"}` : "";

const formatMonths = (months: number) =>
  [count(Math.floor(months / 12), "yr"), count(months % 12, "mo")]
    .filter(Boolean)
    .join(" ");

/** Khoảng tháng [đầu, cuối], hoặc null khi ngày chưa nhập đủ hay chưa đúng. */
const toRange = (startMonth: string, endMonth: string) => {
  if (!MONTH.test(startMonth) || (endMonth && !MONTH.test(endMonth)))
    return null;
  const start = monthIndex(startMonth);
  const end = monthIndex(endMonth);
  return end < start ? null : ([start, end] as const);
};

export const formatDuration = (startMonth: string, endMonth: string) => {
  const range = toRange(startMonth, endMonth);
  return range ? formatMonths(range[1] - range[0] + 1) : "";
};

/** Tổng thời gian làm việc. Hai việc làm cùng lúc chỉ được tính một lần. */
export const totalExperience = (experiences: ExperienceForm[]) => {
  const months = new Set<number>();
  experiences.forEach((item) => {
    const range = toRange(item.startMonth, item.endMonth);
    if (!range) return;
    for (let month = range[0]; month <= range[1]; month++) months.add(month);
  });
  return formatMonths(months.size);
};

export const splitTags = (value: string) => [
  ...new Set(
    value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  ),
];
