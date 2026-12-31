import type { UserDocument } from "../../../api/content/document.api";

const sample = (
  id: string,
  fileName: string,
  size: number,
  dateCreated: string,
): UserDocument => ({ id, fileName, contentType: "", size, dateCreated });

/** File mẫu để xem giao diện, xóa khi đã nối chức năng. */
export const SAMPLE_DOCUMENTS = [
  sample("1", "Báo cáo quý 4 năm 2026.pdf", 2_400_000, "2026-12-20"),
  sample("2", "Hợp đồng thuê văn phòng.docx", 820_000, "2026-12-12"),
  sample("3", "Ngân sách 2027.xlsx", 310_000, "2026-11-30"),
  sample("4", "Giới thiệu sản phẩm.pptx", 9_200_000, "2026-11-02"),
  sample("5", "Sơ đồ hệ thống.png", 1_500_000, "2026-10-15"),
  sample("6", "Ghi chú họp.txt", 4_000, "2026-10-01"),
];
