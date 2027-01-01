export const RATIOS = {
  free: { label: "Gốc", value: 0 },
  square: { label: "1:1", value: 1 },
  wide: { label: "16:9", value: 16 / 9 },
  cover: { label: "2:1 (ảnh bìa)", value: 2 },
  photo: { label: "4:3", value: 4 / 3 },
  story: { label: "9:16", value: 9 / 16 },
} as const;

export const FILTERS = {
  none: { label: "Không", css: "" },
  mono: { label: "Đen trắng", css: "grayscale(1)" },
  warm: { label: "Ấm", css: "sepia(0.35) saturate(1.2)" },
  cool: { label: "Lạnh", css: "hue-rotate(12deg) saturate(0.9)" },
  faded: {
    label: "Phai",
    css: "contrast(0.85) brightness(1.08) saturate(0.75)",
  },
  vivid: { label: "Rực", css: "contrast(1.12) saturate(1.45)" },
} as const;

export const PLACES = {
  top: "Trên",
  middle: "Giữa",
  bottom: "Dưới",
  corner: "Góc dưới phải",
} as const;

export interface ImageEdit {
  ratio: keyof typeof RATIOS;
  zoom: number;
  /** Tâm phần giữ lại, 0 là giữa ảnh, từ -1 đến 1. */
  x: number;
  y: number;
  turns: number;
  flip: boolean;
  /** Ba giá trị dưới tính theo phần trăm, 100 là giữ nguyên. */
  brightness: number;
  contrast: number;
  saturation: number;
  filter: keyof typeof FILTERS;
  text: string;
  textPlace: keyof typeof PLACES;
  /** Cỡ chữ theo phần trăm cạnh ngắn của ảnh. */
  textSize: number;
  textColor: string;
}

export const NO_EDIT: ImageEdit = {
  ratio: "free",
  zoom: 1,
  x: 0,
  y: 0,
  turns: 0,
  flip: false,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  filter: "none",
  text: "",
  textPlace: "bottom",
  textSize: 7,
  textColor: "#ffffff",
};

interface Size {
  width: number;
  height: number;
}

/** Phần ảnh được giữ lại, tính trên ảnh đã xoay. */
export const readArea = ({ width, height }: Size, edit: ImageEdit) => {
  const [w, h] = edit.turns % 2 ? [height, width] : [width, height];
  const ratio = RATIOS[edit.ratio].value || w / h;
  const fullWidth = Math.min(w, h * ratio);
  const areaWidth = fullWidth / edit.zoom;
  const areaHeight = fullWidth / ratio / edit.zoom;
  return {
    width: areaWidth,
    height: areaHeight,
    left: ((w - areaWidth) * (1 + edit.x)) / 2,
    top: ((h - areaHeight) * (1 + edit.y)) / 2,
    full: { width: w, height: h },
  };
};

/** Cỡ ảnh xuất ra, không phóng to quá cỡ thật. */
export const readOutput = (size: Size, edit: ImageEdit, maxSide: number) => {
  const { width, height } = readArea(size, edit);
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    scale,
  };
};

export const readFilterCss = (edit: ImageEdit) =>
  `brightness(${edit.brightness}%) contrast(${edit.contrast}%) saturate(${edit.saturation}%) ${FILTERS[edit.filter].css}`.trim();

/** Bản xem trước và ảnh tải về dùng chung hàm này nên luôn giống nhau. */
export const drawEdit = (
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  edit: ImageEdit,
  maxSide: number,
  background?: string,
) => {
  const size = { width: image.naturalWidth, height: image.naturalHeight };
  const area = readArea(size, edit);
  const output = readOutput(size, edit, maxSide);
  canvas.width = output.width;
  canvas.height = output.height;
  const context = canvas.getContext("2d");
  if (!context) return;
  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, output.width, output.height);
  }
  context.imageSmoothingQuality = "high";
  context.filter = readFilterCss(edit);
  context.scale(output.scale, output.scale);
  context.translate(
    area.full.width / 2 - area.left,
    area.full.height / 2 - area.top,
  );
  if (edit.flip) context.scale(-1, 1);
  context.rotate((edit.turns * Math.PI) / 2);
  context.drawImage(image, -size.width / 2, -size.height / 2);

  const text = edit.text.trim();
  if (!text) return;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.filter = "none";
  const short = Math.min(output.width, output.height);
  const margin = short * 0.05;
  const fontSize = Math.max(8, (short * edit.textSize) / 100);
  context.font = `700 ${fontSize}px "Be Vietnam Pro", system-ui, sans-serif`;
  context.fillStyle = edit.textColor;
  // Bóng mờ để chữ đọc được trên cả nền sáng lẫn nền tối
  context.shadowColor = "rgb(0 0 0 / 0.55)";
  context.shadowBlur = fontSize / 4;
  const corner = edit.textPlace === "corner";
  context.textAlign = corner ? "right" : "center";
  context.textBaseline =
    edit.textPlace === "top"
      ? "top"
      : edit.textPlace === "middle"
        ? "middle"
        : "bottom";
  const y =
    edit.textPlace === "top"
      ? margin
      : edit.textPlace === "middle"
        ? output.height / 2
        : output.height - margin;
  context.fillText(
    text,
    corner ? output.width - margin : output.width / 2,
    y,
    output.width - margin * 2,
  );
};

export const showSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024)).toLocaleString("vi-VN")} KB`
    : `${(bytes / 1024 / 1024).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} MB`;
