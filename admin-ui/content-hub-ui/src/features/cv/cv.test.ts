import { describe, expect, it } from "vitest";
import type { PortfolioResponse } from "../../api/content/portfolio.api";
import {
  fromPortfolio,
  isCv,
  newCv,
  newItem,
  readCvFile,
  readLink,
  showLevel,
  showPeriod,
  toVcard,
} from "./cvStore";
import { matchKeywords, readKeywords } from "./keywords";

const portfolio: PortfolioResponse = {
  fullName: "Nguyễn Văn An",
  headline: "Backend",
  summary: null,
  email: "an@example.com",
  phone: null,
  location: "Hà Nội, Việt Nam",
  website: null,
  githubUrl: "https://github.com/an",
  linkedinUrl: null,
  openToWork: true,
  skills: [{ name: "C#", level: "Advanced" }],
  experiences: [
    {
      position: "Dev",
      company: "ABC",
      startMonth: "2023-02",
      endMonth: null,
      description: "Viết API bằng ASP.NET",
    },
  ],
  educations: [],
  projects: [],
  avatar: null,
  dateModified: null,
  cvs: [],
};

describe("CV", () => {
  it("dựng từ hồ sơ và qua được kiểm tra", () => {
    const cv = fromPortfolio(portfolio, "Bản 1");
    expect(isCv(JSON.parse(JSON.stringify(cv)))).toBe(true);
    expect(
      cv.sections.find(({ key }) => key === "experience")?.items[0],
    ).toMatchObject({ title: "Dev", from: "2023-02", to: "" });
  });

  it("nhập file cấp mã mới, từ chối file sai", () => {
    const cv = newCv("A");
    const copy = readCvFile(JSON.stringify(cv));
    expect(copy?.name).toBe("A");
    expect(copy?.id).not.toBe(cv.id);
    expect(readCvFile("{")).toBeNull();
    expect(readCvFile("null")).toBeNull();
    expect(
      readCvFile(JSON.stringify({ ...cv, color: "red;background:url(x)" })),
    ).toBeNull();
    expect(readCvFile(JSON.stringify({ ...cv, sections: [] }))).toBeNull();
  });

  it("hiện thời gian và mức độ theo ngôn ngữ", () => {
    expect(showPeriod({ from: "2023-02", to: "" }, "vi")).toBe("02/2023 - nay");
    expect(showPeriod({ from: "2023-02", to: "2024-01" }, "en")).toBe(
      "02/2023 - 01/2024",
    );
    expect(showPeriod({ from: "2023-02", to: "" }, "en", true)).toBe("02/2023");
    expect(showPeriod({ from: "", to: "" }, "vi")).toBe("");
    expect(showLevel("Tốt", "en")).toBe("Advanced");
  });

  it("chỉ nhận liên kết web", () => {
    expect(readLink("github.com/an")).toEqual({
      href: "https://github.com/an",
      label: "github.com/an",
    });
    expect(readLink("javascript:alert(1)")).toBeNull();
    expect(readLink(" ")).toBeNull();
  });

  it("xuất danh thiếp", () => {
    const card = toVcard(fromPortfolio(portfolio, "x").person);
    expect(card).toContain("N:Nguyễn;Văn An;;;\r\n");
    expect(card).toContain("ADR:;;;Hà Nội\\, Việt Nam;;;");
    expect(card).not.toContain("TEL");
    expect(card.endsWith("END:VCARD\r\n")).toBe(true);
  });
});

describe("so khớp từ khóa", () => {
  const job =
    "Yêu cầu: có kinh nghiệm React.js, Docker và SQL. Sử dụng C# trong dự án, biết Git. Docker là bắt buộc. Nhanh nhẹn, trung thực.";

  it("lấy từ kỹ thuật, bỏ từ tiếng Việt", () =>
    expect(readKeywords(job)).toEqual([
      "Docker",
      "React.js",
      "SQL",
      "C#",
      "Git",
    ]));

  it("chia đã có và còn thiếu, bỏ qua phần ẩn", () => {
    const cv = newCv("x");
    cv.sections = cv.sections.map((section) =>
      section.key === "skills"
        ? { ...section, items: [newItem({ title: "React" })] }
        : section.key === "projects"
          ? { ...section, hidden: true, items: [newItem({ title: "Docker" })] }
          : section,
    );
    const { found, missing } = matchKeywords(job, cv);
    expect(found).toEqual(["React.js"]);
    expect(missing).toContain("Docker");
  });
});
