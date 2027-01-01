import { describe, expect, it } from "vitest";
import { NO_EDIT, readArea, readFilterCss, readOutput } from "./imageEdit";
import { moveItem } from "../../services/list";
import { markLoop, showTime, srtToVtt } from "./playback";

const size = { width: 4000, height: 3000 };

describe("sửa ảnh", () => {
  it("giữ nguyên khi chưa sửa gì", () => {
    expect(readOutput(size, NO_EDIT, 9000)).toEqual({
      width: 4000,
      height: 3000,
      scale: 1,
    });
    expect(readOutput(size, NO_EDIT, 1000)).toMatchObject({
      width: 1000,
      height: 750,
    });
  });

  it("cắt đúng tỉ lệ và không ra ngoài ảnh", () => {
    for (const ratio of ["square", "wide", "story", "cover"] as const)
      for (const turns of [0, 1])
        for (const x of [-1, 0, 1]) {
          const area = readArea(size, {
            ...NO_EDIT,
            ratio,
            turns,
            x,
            y: x,
            zoom: 2,
          });
          expect(area.left).toBeGreaterThanOrEqual(0);
          expect(area.top).toBeGreaterThanOrEqual(0);
          expect(area.left + area.width).toBeLessThanOrEqual(area.full.width);
          expect(area.top + area.height).toBeLessThanOrEqual(area.full.height);
        }
    const square = readOutput(size, { ...NO_EDIT, ratio: "square" }, 9000);
    expect(square.width).toBe(square.height);
  });

  it("ghép bộ lọc", () =>
    expect(readFilterCss({ ...NO_EDIT, filter: "mono" })).toBe(
      "brightness(100%) contrast(100%) saturate(100%) grayscale(1)",
    ));
});

describe("trình phát", () => {
  it("hiện giờ", () => {
    expect(showTime(65.9)).toBe("1:05");
    expect(showTime(3723)).toBe("1:02:03");
    expect(showTime(Number.NaN)).toBe("0:00");
  });

  it("đặt đoạn lặp theo mọi thứ tự", () => {
    const start = markLoop({ from: null, to: null }, 10);
    expect(markLoop(start, 4)).toEqual({ from: 4, to: 10 });
    expect(markLoop({ from: 4, to: 10 }, 7)).toEqual({ from: 7, to: null });
  });

  it("đổi phụ đề srt", () =>
    expect(srtToVtt("1\r\n00:00:01,500 --> 00:00:02,000\r\nChào, bạn")).toBe(
      "WEBVTT\n\n1\n00:00:01.500 --> 00:00:02.000\nChào, bạn",
    ));

  it("đổi thứ tự, không vượt ra ngoài", () => {
    expect(moveItem([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
    expect(moveItem([1, 2, 3], 2, 1)).toEqual([1, 2, 3]);
  });
});
