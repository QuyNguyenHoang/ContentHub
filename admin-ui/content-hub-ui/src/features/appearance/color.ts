type Rgb = [number, number, number];

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

const parse = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

const format = (rgb: Rgb) =>
  `#${rgb.map((part) => Math.round(part).toString(16).padStart(2, "0")).join("")}`;

const mix = (from: Rgb, to: Rgb, amount: number) =>
  from.map((part, index) => part + (to[index] - part) * amount) as Rgb;

const luminance = (rgb: Rgb) => {
  const [r, g, b] = rgb.map((part) => {
    const value = part / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Độ tương phản theo WCAG, từ 1 đến 21. Chữ thường cần ít nhất 4,5. */
export const contrast = (a: string, b: string) => {
  const [dark, light] = [luminance(parse(a)), luminance(parse(b))].sort(
    (x, y) => x - y,
  );
  return (light + 0.05) / (dark + 0.05);
};

/** Trộn dần về phía `to` cho tới khi đủ tương phản với nền. */
const until = (color: Rgb, to: Rgb, background: string, minimum: number) => {
  for (let amount = 0; amount < 1; amount += 0.04) {
    const next = format(mix(color, to, amount));
    if (contrast(next, background) >= minimum) return next;
  }
  return format(to);
};

const DARK_SURFACE = parse("#121b2e");

/** Bộ biến màu cho nền sáng và nền tối, luôn đủ tương phản dù chọn màu nào. */
export const buildAccent = (hex: string) => {
  const base = parse(hex);
  const strong = until(base, BLACK, "#ffffff", 4.6);
  const hover = format(mix(parse(strong), BLACK, 0.14));
  const lightSoft = format(mix(base, WHITE, 0.9));
  const darkSoft = format(mix(DARK_SURFACE, base, 0.25));
  return {
    light: {
      "--ad-accent": hex,
      "--ad-accent-strong": strong,
      "--ad-accent-hover": hover,
      "--ad-accent-text": until(base, BLACK, lightSoft, 5.5),
      "--ad-accent-soft": lightSoft,
    },
    dark: {
      "--ad-accent": until(base, WHITE, "#121b2e", 4),
      "--ad-accent-strong": strong,
      "--ad-accent-hover": hover,
      "--ad-accent-text": until(base, WHITE, darkSoft, 6),
      "--ad-accent-soft": darkSoft,
    },
  };
};
