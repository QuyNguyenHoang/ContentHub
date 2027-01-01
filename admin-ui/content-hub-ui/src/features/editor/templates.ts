export interface Template {
  key: string;
  label: string;
  hint: string;
  html: string;
}

const heading = (text: string) => `<h2>${text}</h2><p></p>`;

export const TEMPLATES: Template[] = [
  {
    key: "guide",
    label: "Hướng dẫn từng bước",
    hint: "Mục tiêu, chuẩn bị, các bước, lỗi hay gặp",
    html: `<h2>Bạn sẽ làm được gì</h2><p></p><h2>Cần chuẩn bị</h2><ul><li><p></p></li></ul><h2>Các bước</h2><ol><li><p></p></li></ol>${heading("Lỗi hay gặp")}${heading("Bước tiếp theo")}`,
  },
  {
    key: "bug",
    label: "Kể lại một lỗi",
    hint: "Triệu chứng, nguyên nhân, cách sửa",
    html: `${heading("Chuyện gì đã xảy ra")}${heading("Tìm nguyên nhân thế nào")}<h2>Cách sửa</h2><pre><code></code></pre>${heading("Lần sau tránh ra sao")}`,
  },
  {
    key: "compare",
    label: "So sánh lựa chọn",
    hint: "Bảng so sánh và khi nào nên dùng",
    html: `${heading("Bài toán")}<h2>So sánh nhanh</h2><table><tbody><tr><th><p>Tiêu chí</p></th><th><p>Cách 1</p></th><th><p>Cách 2</p></th></tr><tr><td><p></p></td><td><p></p></td><td><p></p></td></tr><tr><td><p></p></td><td><p></p></td><td><p></p></td></tr></tbody></table>${heading("Nên chọn cái nào")}`,
  },
  {
    key: "review",
    label: "Tổng kết dự án",
    hint: "Mục tiêu, kết quả, bài học",
    html: `${heading("Mục tiêu")}${heading("Đã làm những gì")}${heading("Kết quả")}<h2>Bài học</h2><ul><li><p></p></li></ul>`,
  },
];
