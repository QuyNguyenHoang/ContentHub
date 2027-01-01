import type {
  PortfolioResponse,
  SkillLevel,
} from "../../api/content/portfolio.api";
import { createLocalStore } from "../../services/localStore";

export type Lang = "vi" | "en";

interface SectionInfo {
  vi: string;
  en: string;
  /** Nhãn hai ô đầu của mỗi mục. Không có nghĩa là phần chỉ gồm một đoạn chữ. */
  fields?: [string, string];
  time?: "range" | "single";
  text?: boolean;
}

export const SECTIONS = {
  summary: { vi: "Giới thiệu", en: "Summary" },
  experience: {
    vi: "Kinh nghiệm",
    en: "Experience",
    fields: ["Vị trí", "Công ty"],
    time: "range",
    text: true,
  },
  projects: {
    vi: "Dự án",
    en: "Projects",
    fields: ["Tên dự án", "Vai trò, công nghệ"],
    time: "range",
    text: true,
  },
  education: {
    vi: "Học vấn",
    en: "Education",
    fields: ["Trường", "Ngành học, bằng cấp"],
    time: "range",
    text: true,
  },
  skills: { vi: "Kỹ năng", en: "Skills", fields: ["Kỹ năng", "Mức độ"] },
  certificates: {
    vi: "Chứng chỉ",
    en: "Certificates",
    fields: ["Chứng chỉ", "Nơi cấp"],
    time: "single",
  },
  awards: {
    vi: "Giải thưởng",
    en: "Awards",
    fields: ["Giải thưởng", "Nơi trao"],
    time: "single",
    text: true,
  },
  languages: {
    vi: "Ngôn ngữ",
    en: "Languages",
    fields: ["Ngôn ngữ", "Trình độ"],
  },
} as const satisfies Record<string, SectionInfo>;

export type SectionKey = keyof typeof SECTIONS;
export const sectionInfo = (key: SectionKey): SectionInfo => SECTIONS[key];

export const TEMPLATES = {
  modern: "Hiện đại",
  classic: "Cổ điển",
  sidebar: "Hai cột",
  compact: "Gọn",
  bold: "Nổi bật",
} as const;

export const FONTS = {
  sans: { label: "Be Vietnam Pro", css: '"Be Vietnam Pro", sans-serif' },
  serif: {
    label: "Có chân",
    css: 'Cambria, Georgia, "Times New Roman", serif',
  },
  plain: { label: "Arial", css: "Arial, Helvetica, sans-serif" },
} as const;

/** Màu nào cũng đủ đậm để đọc trên giấy trắng. */
export const COLORS = {
  "#3730a3": "Chàm",
  "#0f766e": "Xanh ngọc",
  "#1d4ed8": "Xanh dương",
  "#9f1239": "Đỏ rượu",
  "#9a3412": "Cam đất",
  "#166534": "Xanh lá",
  "#1e293b": "Than",
} as const;

export const PERSON = {
  fullName: "Họ tên",
  headline: "Vị trí ứng tuyển",
  email: "Email",
  phone: "Điện thoại",
  location: "Nơi ở",
  website: "Website",
  github: "GitHub",
  linkedin: "LinkedIn",
} as const;

export type Person = Record<keyof typeof PERSON, string>;

export interface CvItem {
  id: string;
  title: string;
  subtitle: string;
  /** "YYYY-MM". Có `from` mà thiếu `to` nghĩa là đang tiếp tục. */
  from: string;
  to: string;
  text: string;
}

export interface CvSection {
  key: SectionKey;
  hidden: boolean;
  items: CvItem[];
}

export interface Cv {
  id: string;
  name: string;
  template: keyof typeof TEMPLATES;
  font: keyof typeof FONTS;
  color: string;
  lang: Lang;
  person: Person;
  summary: string;
  sections: CvSection[];
  updatedAt: string;
}

export const newItem = (part: Partial<CvItem> = {}): CvItem => ({
  id: crypto.randomUUID(),
  title: "",
  subtitle: "",
  from: "",
  to: "",
  text: "",
  ...part,
});

const KEYS = Object.keys(SECTIONS) as SectionKey[];

export const newCv = (name: string): Cv => ({
  id: crypto.randomUUID(),
  name,
  template: "modern",
  font: "sans",
  color: "#3730a3",
  lang: "vi",
  person: {
    fullName: "",
    headline: "",
    email: "",
    phone: "",
    location: "",
    website: "",
    github: "",
    linkedin: "",
  },
  summary: "",
  sections: KEYS.map((key) => ({ key, hidden: false, items: [] })),
  updatedAt: new Date().toISOString(),
});

const LEVELS: Record<SkillLevel, string> = {
  Beginner: "Cơ bản",
  Intermediate: "Trung bình",
  Advanced: "Tốt",
  Expert: "Chuyên sâu",
};

/** Mức kỹ năng lấy từ hồ sơ được dịch khi CV đổi sang tiếng Anh. */
export const showLevel = (level: string, lang: Lang) =>
  lang === "vi"
    ? level
    : (Object.entries(LEVELS).find(([, label]) => label === level)?.[0] ??
      level);

export const fromPortfolio = (data: PortfolioResponse, name: string): Cv => {
  const items: Partial<Record<SectionKey, CvItem[]>> = {
    experience: data.experiences.map((entry) =>
      newItem({
        title: entry.position,
        subtitle: entry.company,
        from: entry.startMonth,
        to: entry.endMonth ?? "",
        text: entry.description ?? "",
      }),
    ),
    education: data.educations.map((entry) =>
      newItem({
        title: entry.school,
        subtitle: entry.degree ?? "",
        from: entry.startMonth,
        to: entry.endMonth ?? "",
        text: entry.description ?? "",
      }),
    ),
    projects: data.projects.map((entry) =>
      newItem({
        title: entry.name,
        subtitle: [entry.role, entry.technologies].filter(Boolean).join(", "),
        text: [entry.description, entry.url].filter(Boolean).join("\n"),
      }),
    ),
    skills: data.skills.map((skill) =>
      newItem({ title: skill.name, subtitle: LEVELS[skill.level] ?? "" }),
    ),
  };
  const cv = newCv(name);
  return {
    ...cv,
    person: {
      fullName: data.fullName,
      headline: data.headline ?? "",
      email: data.email ?? "",
      phone: data.phone ?? "",
      location: data.location ?? "",
      website: data.website ?? "",
      github: data.githubUrl ?? "",
      linkedin: data.linkedinUrl ?? "",
    },
    summary: data.summary ?? "",
    sections: cv.sections.map((section) => ({
      ...section,
      items: items[section.key] ?? [],
    })),
  };
};

const isText = (value: unknown): value is string => typeof value === "string";
const MONTH = /^(\d{4}-(0[1-9]|1[0-2]))?$/;

const isItem = (value: unknown): value is CvItem => {
  const item = value as CvItem | null;
  return (
    [item?.id, item?.title, item?.subtitle, item?.text].every(isText) &&
    [item?.from, item?.to].every((month) => isText(month) && MONTH.test(month))
  );
};

export const isCv = (value: unknown): value is Cv => {
  const cv = value as Cv | null;
  return (
    [cv?.id, cv?.name, cv?.summary, cv?.updatedAt].every(isText) &&
    cv !== null &&
    Object.hasOwn(TEMPLATES, cv.template) &&
    Object.hasOwn(FONTS, cv.font) &&
    Object.hasOwn(COLORS, cv.color) &&
    (cv.lang === "vi" || cv.lang === "en") &&
    typeof cv.person === "object" &&
    Object.keys(PERSON).every((key) =>
      isText(cv.person?.[key as keyof Person]),
    ) &&
    Array.isArray(cv.sections) &&
    cv.sections.length === KEYS.length &&
    KEYS.every((key) => cv.sections.some((section) => section?.key === key)) &&
    cv.sections.every(
      ({ hidden, items }) =>
        typeof hidden === "boolean" &&
        Array.isArray(items) &&
        items.every(isItem),
    )
  );
};

export const cvStore = createLocalStore<Cv[]>(
  "cvs",
  [],
  (value): value is Cv[] => Array.isArray(value) && value.every(isCv),
  { perUser: true },
);

/** Đọc file JSON đã xuất. Trả về null nếu không đúng dạng. */
export const readCvFile = (text: string): Cv | null => {
  try {
    const value: unknown = JSON.parse(text);
    return isCv(value) ? { ...value, id: crypto.randomUUID() } : null;
  } catch {
    return null;
  }
};

const showMonth = (month: string) => month.split("-").reverse().join("/");

export const showPeriod = (
  { from, to }: Pick<CvItem, "from" | "to">,
  lang: Lang,
  single = false,
) => {
  if (!from) return showMonth(to);
  if (single) return showMonth(from);
  return `${showMonth(from)} - ${to ? showMonth(to) : lang === "vi" ? "nay" : "present"}`;
};

/** Chỉ mở liên kết web, không mở các dạng như "javascript:". */
export const readLink = (text: string) => {
  const value = text.trim();
  if (!value) return null;
  try {
    const url = new URL(
      /^https?:\/\//i.test(value) ? value : `https://${value}`,
    );
    return {
      href: url.href,
      label: (url.host + url.pathname).replace(/^www\.|\/$/g, ""),
    };
  } catch {
    return null;
  }
};

const escapeCard = (text: string) =>
  text.replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\r?\n/g, "\\n");

/** Danh thiếp để lưu vào danh bạ điện thoại. */
export const toVcard = (person: Person) => {
  const words = person.fullName.trim().split(/\s+/);
  // Tên Việt: chữ đầu là họ, phần còn lại là tên đệm và tên
  const [family, ...given] = words.length > 1 ? words : ["", ...words];
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeCard(family)};${escapeCard(given.join(" "))};;;`,
    `FN:${escapeCard(person.fullName.trim())}`,
    person.headline && `TITLE:${escapeCard(person.headline)}`,
    person.email && `EMAIL;TYPE=INTERNET:${escapeCard(person.email)}`,
    person.phone && `TEL;TYPE=CELL:${escapeCard(person.phone)}`,
    person.location && `ADR:;;;${escapeCard(person.location)};;;`,
    ...[person.website, person.linkedin, person.github].map((text) => {
      const link = readLink(text);
      return link && `URL:${link.href}`;
    }),
    "END:VCARD",
  ];
  return lines.filter(Boolean).join("\r\n") + "\r\n";
};
