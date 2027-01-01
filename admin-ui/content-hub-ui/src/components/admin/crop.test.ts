import { expect, it } from "vitest";
import { clampCrop, MAX_ZOOM, START } from "./crop";

const wide = { width: 2000, height: 1000 };

it("ảnh ngang chỉ kéo được theo chiều ngang khi chưa phóng", () => {
  expect(clampCrop({ ...START, x: 9, y: 9 }, wide)).toMatchObject({
    x: 0.5,
    y: 0,
  });
});

it("xoay 90 độ thì đổi chiều kéo", () => {
  expect(clampCrop({ ...START, turns: 1, x: 9, y: -9 }, wide)).toMatchObject({
    x: 0,
    y: -0.5,
  });
});

it("giới hạn phóng to và gộp số lần xoay", () => {
  expect(clampCrop({ ...START, zoom: 99, turns: -1 }, wide)).toMatchObject({
    zoom: MAX_ZOOM,
    turns: 3,
  });
  expect(clampCrop({ ...START, zoom: 0.1 }, wide).zoom).toBe(1);
});
