/**
 * Bản đồ kỹ năng: mỗi dòng là một kỹ năng, mỗi cột là chức năng giúp đạt mức 1 đến 4.
 * Muốn lên mức cao thì làm lần lượt từ trái sang phải.
 */
export const SKILL_MAP = [
  {
    key: "react",
    name: "React và trạng thái giao diện",
    levels: [
      ["A02", "A10"],
      ["C02", "D02", "K01"],
      ["B02", "H03", "K06"],
      ["B15"],
    ],
  },
  {
    key: "ui",
    name: "Accessibility và UI",
    levels: [[], ["A03", "A08", "B12", "D02", "G07"], ["A13"], []],
  },
  {
    key: "speed",
    name: "Hiệu năng frontend",
    levels: [[], ["A01", "E01", "E07"], ["E08", "H03", "J10", "A13"], []],
  },
  {
    key: "offline",
    name: "Offline và đồng bộ",
    levels: [["A10"], [], ["A11", "B02"], ["K08", "B09"]],
  },
  {
    key: "api",
    name: "Thiết kế API và nghiệp vụ",
    levels: [["A05"], ["C08", "I02"], ["D06", "B05", "F02", "I10"], ["H14"]],
  },
  {
    key: "database",
    name: "Database",
    levels: [
      ["A05"],
      ["A04", "C02"],
      ["H02", "C11", "H08", "L10"],
      ["L05", "F08"],
    ],
  },
  {
    key: "concurrency",
    name: "Concurrency và nhất quán",
    levels: [[], ["C02", "C08"], ["B07", "C14", "F05"], ["F03", "L13"]],
  },
  {
    key: "realtime",
    name: "Realtime",
    levels: [[], ["C15"], ["C01", "C05"], ["B09", "C13"]],
  },
  {
    key: "auth",
    name: "Xác thực và phân quyền",
    levels: [
      ["G01"],
      ["G02", "D05"],
      ["B14", "G03", "G06", "H05"],
      ["C12", "G11", "I09"],
    ],
  },
  {
    key: "security",
    name: "Bảo mật ứng dụng",
    levels: [[], ["D14", "L14"], ["B01", "E06", "I01", "K04"], ["J05", "L15"]],
  },
  {
    key: "media",
    name: "File và media",
    levels: [["B03"], ["E04", "E07"], ["E02", "E03", "E09", "E15"], []],
  },
  {
    key: "payment",
    name: "Thanh toán và kế toán",
    levels: [[], ["F01", "F04"], ["F02", "F06", "F10"], ["F03", "F08"]],
  },
  {
    key: "search",
    name: "Tìm kiếm và gợi ý",
    levels: [["J04"], [], ["A07", "A09", "A14", "I06"], ["I04"]],
  },
  {
    key: "ai",
    name: "AI ứng dụng",
    levels: [[], ["I05", "D16"], ["D08", "C16", "I06"], ["I04", "I12"]],
  },
  {
    key: "testing",
    name: "Kiểm thử",
    levels: [[], ["B04", "J03"], ["L01", "H05"], ["L15"]],
  },
  {
    key: "devops",
    name: "DevOps và phát hành",
    levels: [[], ["L03"], ["L02", "L04", "H10", "L06"], ["L05"]],
  },
  {
    key: "reliability",
    name: "Giám sát và độ tin cậy",
    levels: [[], [], ["H12", "L07", "J11"], ["L08", "L11", "L12"]],
  },
  {
    key: "architecture",
    name: "Kiến trúc",
    levels: [[], ["D03", "I08"], ["H13"], ["B15", "I11", "L13", "L16"]],
  },
  {
    key: "product",
    name: "Sản phẩm và làm việc chuyên nghiệp",
    levels: [["D12"], ["J06", "J12"], ["H11", "J11"], ["L08"]],
  },
] as const;

export type SkillKey = (typeof SKILL_MAP)[number]["key"];

export const LEVELS = {
  1: { name: "Cơ bản", hint: "Luồng chính chạy đúng, hiểu code mình viết." },
  2: {
    name: "Vững",
    hint: "Tự thiết kế, xử lý lỗi và trường hợp biên, có test.",
  },
  3: {
    name: "Nâng cao",
    hint: "Xử lý được đồng thời, hiệu năng hoặc bảo mật, có số đo chứng minh.",
  },
  4: {
    name: "Chuyên sâu",
    hint: "Cân nhắc nhiều kiến trúc, chịu được lỗi, vận hành thật và bảo vệ được lựa chọn.",
  },
} as const;
