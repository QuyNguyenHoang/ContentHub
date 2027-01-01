import { describe, expect, it } from "vitest";
import {
  ACCENTS,
  buildCss,
  DEFAULT_APPEARANCE,
  DEFAULT_LOOK,
  isDarkTime,
  readAppearanceFile,
} from "./appearanceStore";
import { buildAccent, contrast } from "./color";

describe("màu nhấn", () => {
  it("tính đúng độ tương phản", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 1);
  });

  it("mọi màu đều đủ tương phản, kể cả màu rất nhạt hoặc rất đậm", () => {
    for (const color of [
      ...Object.keys(ACCENTS),
      "#ffff00",
      "#ffffff",
      "#000000",
    ]) {
      const { light, dark } = buildAccent(color);
      const at = (a: string, b: string) => expect(contrast(a, b), color);
      at(light["--ad-accent-strong"], "#ffffff").toBeGreaterThanOrEqual(4.5);
      at(light["--ad-accent-hover"], "#ffffff").toBeGreaterThanOrEqual(4.5);
      at(
        light["--ad-accent-text"],
        light["--ad-accent-soft"],
      ).toBeGreaterThanOrEqual(4.5);
      at(
        dark["--ad-accent-text"],
        dark["--ad-accent-soft"],
      ).toBeGreaterThanOrEqual(4.5);
      at(dark["--ad-accent-text"], "#121b2e").toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("tùy chỉnh giao diện", () => {
  it("màu mặc định giữ nguyên bộ màu gốc", () => {
    expect(buildCss(DEFAULT_LOOK)).not.toContain("--ad-accent");
    expect(buildCss({ ...DEFAULT_LOOK, accent: "#e11d48" })).toContain(
      "--ad-accent:#e11d48",
    );
  });

  it("hẹn giờ qua nửa đêm", () => {
    const schedule = { on: true, from: "19:00", to: "06:00" };
    const at = (hour: number) =>
      isDarkTime(schedule, new Date(2027, 0, 1, hour));
    expect([at(18), at(19), at(23), at(5), at(6)]).toEqual([
      false,
      true,
      true,
      true,
      false,
    ]);
    expect(
      isDarkTime(
        { on: true, from: "08:00", to: "10:00" },
        new Date(2027, 0, 1, 9),
      ),
    ).toBe(true);
  });

  it("từ chối file có màu lạ", () => {
    const file = (accent: string) =>
      JSON.stringify({
        ...DEFAULT_APPEARANCE,
        look: { ...DEFAULT_LOOK, accent },
      });
    expect(readAppearanceFile(file("#123456"))?.look.accent).toBe("#123456");
    expect(readAppearanceFile(file("red}body{display:none"))).toBeNull();
    expect(readAppearanceFile("")).toBeNull();
  });
});
