export interface Crop {
  /** 1 là ảnh vừa phủ kín khung. */
  zoom: number;
  /** Số lần xoay 90 độ theo chiều kim đồng hồ. */
  turns: number;
  /** Độ lệch so với giữa khung, tính theo cạnh khung (0.5 là nửa khung). */
  x: number;
  y: number;
}

interface Size {
  width: number;
  height: number;
}

export const MAX_ZOOM = 4;
export const START: Crop = { zoom: 1, turns: 0, x: 0, y: 0 };

/** Giữ ảnh luôn phủ kín khung, không để hở mép. */
export const clampCrop = (crop: Crop, { width, height }: Size): Crop => {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, crop.zoom));
  const turns = ((crop.turns % 4) + 4) % 4;
  const [wide, tall] = turns % 2 ? [height, width] : [width, height];
  const short = Math.min(width, height);
  const limit = (value: number, side: number) => {
    const max = ((side / short) * zoom - 1) / 2;
    return Math.min(max, Math.max(-max, value)) + 0; // +0 để không ra -0
  };
  return { zoom, turns, x: limit(crop.x, wide), y: limit(crop.y, tall) };
};

/** Vẽ phần ảnh đã chọn ra khung vuông. Bản xem trước và ảnh tải lên dùng chung. */
export const drawCrop = (
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  { zoom, turns, x, y }: Crop,
) => {
  const context = canvas.getContext("2d");
  if (!context) return;
  const side = canvas.width;
  const { naturalWidth: width, naturalHeight: height } = image;
  const scale = (side / Math.min(width, height)) * zoom;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, side, side);
  context.imageSmoothingQuality = "high";
  context.translate(side / 2 + x * side, side / 2 + y * side);
  context.rotate((turns * Math.PI) / 2);
  context.scale(scale, scale);
  context.drawImage(image, -width / 2, -height / 2);
};
