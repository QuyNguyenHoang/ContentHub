export type CsvValue = string | number | null | undefined;

/** Excel chạy ô bắt đầu bằng các ký tự này như công thức, thêm dấu nháy để chặn. */
const protect = (text: string) =>
  /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;

const toCell = (value: CsvValue) => {
  if (value === null || value === undefined) return "";
  const text = typeof value === "number" ? String(value) : protect(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

/** Ký tự đầu file giúp Excel đọc đúng dấu tiếng Việt. */
export const toCsv = (rows: CsvValue[][]) =>
  `\ufeff${rows.map((row) => row.map(toCell).join(",")).join("\r\n")}\r\n`;
