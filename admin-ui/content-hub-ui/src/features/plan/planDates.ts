/** Ngày ở dạng "YYYY-MM-DD" theo giờ máy, tính bằng UTC để không lệch vì đổi giờ. */
export const toDay = (date: Date) => date.toLocaleDateString("en-CA");

const parse = (day: string) => new Date(`${day}T00:00:00Z`);
const format = (date: Date) => date.toISOString().slice(0, 10);

export const isDay = (value: unknown): value is string =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(parse(value).getTime()) &&
  format(parse(value)) === value;

export const addDays = (day: string, count: number) => {
  const date = parse(day);
  date.setUTCDate(date.getUTCDate() + count);
  return format(date);
};

/** Ngày 31 chuyển sang tháng ngắn hơn thì lấy ngày cuối của tháng đó. */
export const addMonths = (day: string, count: number) => {
  const date = parse(day);
  const wanted = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + count);
  const last = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();
  date.setUTCDate(Math.min(wanted, last));
  return format(date);
};

/** Tuần bắt đầu từ thứ hai. */
export const weekOf = (day: string) => {
  const start = addDays(day, -((parse(day).getUTCDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
};

/** Đủ các tuần chứa tháng của `day`, kể cả ngày lẻ của tháng trước và sau. */
export const monthOf = (day: string) => {
  const month = day.slice(0, 7);
  const days = weekOf(`${month}-01`);
  while (addDays(days[days.length - 1], 1).startsWith(month))
    days.push(...weekOf(addDays(days[days.length - 1], 1)));
  return days;
};

export const showDate = (day: string, options: Intl.DateTimeFormatOptions) =>
  parse(day).toLocaleDateString("vi-VN", { ...options, timeZone: "UTC" });
