/** "1:05" hoặc "1:02:03". */
export const showTime = (seconds: number) => {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const parts = [
    Math.floor(total / 3600),
    Math.floor(total / 60) % 60,
    total % 60,
  ];
  const shown = parts[0] > 0 ? parts : parts.slice(1);
  return shown
    .map((part, index) => (index === 0 ? part : String(part).padStart(2, "0")))
    .join(":");
};

export interface Loop {
  from: number | null;
  to: number | null;
}

/** Đặt điểm đầu rồi điểm cuối. Điểm cuối nằm trước điểm đầu thì đổi chỗ. */
export const markLoop = (loop: Loop, time: number): Loop => {
  if (loop.from === null || loop.to !== null) return { from: time, to: null };
  return time === loop.from
    ? loop
    : { from: Math.min(loop.from, time), to: Math.max(loop.from, time) };
};

/** Trình duyệt chỉ đọc phụ đề WebVTT, file .srt phải đổi sang. */
export const srtToVtt = (text: string) =>
  `WEBVTT\n\n${text
    .replace(/^\ufeff/, "")
    .replace(/\r\n?/g, "\n")
    .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2")}`;
