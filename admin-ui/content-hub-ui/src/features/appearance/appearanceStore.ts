import { createLocalStore } from "../../services/localStore";
import { buildAccent } from "./color";

export const ACCENTS = {
  "#6366f1": "Chàm",
  "#0ea5e9": "Xanh trời",
  "#2563eb": "Xanh dương",
  "#0d9488": "Xanh ngọc",
  "#16a34a": "Xanh lá",
  "#ca8a04": "Vàng nghệ",
  "#ea580c": "Cam",
  "#e11d48": "Đỏ hồng",
  "#c026d3": "Tím hồng",
  "#475569": "Xám thép",
} as const;

export const FONTS = {
  default: {
    label: "Be Vietnam Pro",
    css: '"Be Vietnam Pro", system-ui, sans-serif',
  },
  system: { label: "Của thiết bị", css: "system-ui, sans-serif" },
  serif: {
    label: "Có chân",
    css: 'Cambria, Georgia, "Times New Roman", serif',
  },
  wide: { label: "Nét rộng", css: "Verdana, Tahoma, sans-serif" },
} as const;

export const SIZES = {
  small: { label: "Nhỏ", css: "93.75%" },
  normal: { label: "Vừa", css: "100%" },
  large: { label: "Lớn", css: "112.5%" },
  huge: { label: "Rất lớn", css: "125%" },
} as const;

export const CORNERS = {
  sharp: { label: "Vuông", css: "3px" },
  normal: { label: "Vừa", css: "12px" },
  round: { label: "Tròn", css: "20px" },
} as const;

export const DENSITIES = {
  compact: { label: "Dày", css: "2.15rem" },
  normal: { label: "Vừa", css: "2.5rem" },
  relaxed: { label: "Thoáng", css: "2.9rem" },
} as const;

/** Ảnh nền riêng, đã nén, lưu tách ra vì nặng hơn các lựa chọn khác nhiều. */
export const backgroundStore = createLocalStore<string>(
  "background",
  "",
  (value): value is string =>
    value === "" ||
    (typeof value === "string" &&
      /^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/.test(value)),
);

export const PATTERNS = {
  none: { label: "Trơn", css: "none" },
  dots: {
    label: "Chấm",
    css: "radial-gradient(var(--ad-line-strong) 1px, transparent 1.5px)",
  },
  grid: {
    label: "Kẻ ô",
    css: "linear-gradient(var(--ad-line) 1px, transparent 1px), linear-gradient(90deg, var(--ad-line) 1px, transparent 1px)",
  },
  photo: { label: "Ảnh của bạn", css: "none" },
} as const;

export interface Look {
  accent: string;
  font: keyof typeof FONTS;
  size: keyof typeof SIZES;
  corner: keyof typeof CORNERS;
  density: keyof typeof DENSITIES;
  pattern: keyof typeof PATTERNS;
  lessMotion: boolean;
  highContrast: boolean;
}

export const DEFAULT_LOOK: Look = {
  accent: "#6366f1",
  font: "default",
  size: "normal",
  corner: "normal",
  density: "normal",
  pattern: "none",
  lessMotion: false,
  highContrast: false,
};

export interface Schedule {
  on: boolean;
  /** Giờ bắt đầu và kết thúc nền tối, dạng "HH:mm". */
  from: string;
  to: string;
}

export interface Preset {
  name: string;
  look: Look;
}

export interface Appearance {
  look: Look;
  schedule: Schedule;
  presets: Preset[];
}

export const DEFAULT_APPEARANCE: Appearance = {
  look: DEFAULT_LOOK,
  schedule: { on: false, from: "19:00", to: "06:00" },
  presets: [],
};

export const isLook = (value: unknown): value is Look => {
  const look = value as Look | null;
  return (
    typeof look?.accent === "string" &&
    /^#[\da-f]{6}$/i.test(look.accent) &&
    Object.hasOwn(FONTS, look.font) &&
    Object.hasOwn(SIZES, look.size) &&
    Object.hasOwn(CORNERS, look.corner) &&
    Object.hasOwn(DENSITIES, look.density) &&
    Object.hasOwn(PATTERNS, look.pattern) &&
    typeof look.lessMotion === "boolean" &&
    typeof look.highContrast === "boolean"
  );
};

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export const isAppearance = (value: unknown): value is Appearance => {
  const data = value as Appearance | null;
  return (
    isLook(data?.look) &&
    typeof data.schedule?.on === "boolean" &&
    TIME.test(data.schedule.from) &&
    TIME.test(data.schedule.to) &&
    Array.isArray(data.presets) &&
    data.presets.every(
      (preset) => typeof preset?.name === "string" && isLook(preset.look),
    )
  );
};

export const appearanceStore = createLocalStore<Appearance>(
  "appearance",
  DEFAULT_APPEARANCE,
  isAppearance,
);

export const readAppearanceFile = (text: string): Appearance | null => {
  try {
    const value: unknown = JSON.parse(text);
    return isAppearance(value) ? value : null;
  } catch {
    return null;
  }
};

/** Giờ hiện tại có nằm trong khoảng nền tối không, kể cả khoảng qua nửa đêm. */
export const isDarkTime = ({ from, to }: Schedule, now: Date) => {
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return from <= to ? time >= from && time < to : time >= from || time < to;
};

const block = (selector: string, values: Record<string, string>) =>
  `${selector}{${Object.entries(values)
    .map(([name, value]) => `${name}:${value};`)
    .join("")}}`;

/** Chỉ ghi những gì khác mặc định, để màu gốc đã tinh chỉnh vẫn được giữ. */
export const buildCss = (look: Look, photo = "") => {
  const hasPhoto = look.pattern === "photo" && photo !== "";
  const accent = buildAccent(look.accent);
  const custom = look.accent !== DEFAULT_LOOK.accent;
  return [
    block(":root", {
      "--ad-font": FONTS[look.font].css,
      "--ad-radius": CORNERS[look.corner].css,
      "--ad-control": DENSITIES[look.density].css,
      // Phủ màu nền lên ảnh để chữ nằm trên vẫn đọc được
      "--ad-pattern": hasPhoto
        ? `linear-gradient(color-mix(in srgb, var(--ad-bg) 80%, transparent) 0 0), url("${photo}")`
        : PATTERNS[look.pattern].css,
      ...(hasPhoto ? { "--ad-pattern-size": "cover" } : {}),
      ...(custom ? accent.light : {}),
      ...(look.highContrast
        ? {
            "--ad-muted": "#334155",
            "--ad-line": "#94a3b8",
            "--ad-line-strong": "#475569",
            "--ad-ink": "#000",
          }
        : {}),
    }),
    block('[data-coreui-theme="dark"]', {
      ...(custom ? accent.dark : {}),
      ...(look.highContrast
        ? {
            "--ad-muted": "#dbe4f0",
            "--ad-line": "#64748b",
            "--ad-line-strong": "#a3b3c9",
            "--ad-ink": "#fff",
          }
        : {}),
    }),
    block("html", { "font-size": SIZES[look.size].css }),
    look.lessMotion
      ? "*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}"
      : "",
  ].join("\n");
};

/** Áp dụng ngay khi mở web và mỗi khi người dùng đổi lựa chọn. */
export const startAppearance = () => {
  const style = document.createElement("style");
  style.id = "appearance";
  const apply = () => {
    style.textContent = buildCss(
      appearanceStore.get().look,
      backgroundStore.get(),
    );
    // Luôn đứng sau các file giao diện tải sau để không bị đè
    document.body.append(style);
  };
  apply();
  appearanceStore.subscribe(apply);
  backgroundStore.subscribe(apply);
};
