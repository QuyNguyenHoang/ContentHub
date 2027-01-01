import { describe, expect, it } from "vitest";
import { addDays, addMonths, isDay, monthOf, weekOf } from "./planDates";
import {
  isPlans,
  movePlan,
  readReminders,
  toIcs,
  topicColor,
  type Plan,
} from "./planStore";

const plan = (id: string, part: Partial<Plan> = {}): Plan => ({
  id,
  title: id,
  note: "",
  topic: "",
  stage: "idea",
  due: "",
  createdAt: "",
  ...part,
});

describe("ngày", () => {
  it("nhận đúng ngày có thật", () => {
    expect(isDay("2028-02-29")).toBe(true);
    expect(isDay("2027-02-29")).toBe(false);
    expect(isDay("01/02/2027")).toBe(false);
  });

  it("cộng ngày, cộng tháng qua ranh giới", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonths("2027-01-15", -1)).toBe("2026-12-15");
  });

  it("tuần bắt đầu thứ hai, tháng đủ tuần", () => {
    expect(weekOf("2027-01-03")[0]).toBe("2026-12-28");
    const days = monthOf("2027-01-20");
    expect(days[0]).toBe("2026-12-28");
    expect(days.at(-1)).toBe("2027-01-31");
    // Tháng 2/2027 bắt đầu đúng thứ hai, vừa khít 4 tuần
    expect(monthOf("2027-02-10")).toHaveLength(28);
    expect(monthOf("2026-08-10")).toHaveLength(42);
  });
});

describe("kế hoạch", () => {
  const plans = [plan("a"), plan("b", { stage: "writing" }), plan("c")];

  it("chuyển cột và chèn đúng chỗ", () => {
    expect(movePlan(plans, "c", "writing", "b").map(({ id }) => id)).toEqual([
      "a",
      "c",
      "b",
    ]);
    expect(movePlan(plans, "a", "review").at(-1)).toMatchObject({
      id: "a",
      stage: "review",
    });
    expect(movePlan(plans, "x", "review")).toBe(plans);
  });

  it("chỉ nhắc việc chưa đăng", () => {
    const due = [
      plan("trễ", { due: "2026-12-30" }),
      plan("nay", { due: "2027-01-01" }),
      plan("xong", { due: "2026-12-30", stage: "published" }),
      plan("sau", { due: "2027-01-05" }),
    ];
    const { late, today } = readReminders(due, "2027-01-01");
    expect(late.map(({ id }) => id)).toEqual(["trễ"]);
    expect(today.map(({ id }) => id)).toEqual(["nay"]);
  });

  it("màu chủ đề ổn định, không phân biệt hoa thường", () =>
    expect(topicColor("React ")).toBe(topicColor("react")));

  it("loại dữ liệu hỏng", () => {
    expect(isPlans([plan("a")])).toBe(true);
    expect(isPlans([{ ...plan("a"), stage: "toString" }])).toBe(false);
    expect(isPlans([null])).toBe(false);
  });

  it("xuất lịch đúng chuẩn", () => {
    const text = toIcs(
      [
        plan("a", {
          title: "Viết về cà phê, trà; và những điều rất dài dòng khác nữa nhé",
          due: "2026-12-31",
          note: "một\nhai",
        }),
      ],
      new Date("2026-12-01T00:00:00Z"),
    );
    expect(text).toContain("DTSTAMP:20261201T000000Z");
    expect(text).toContain("DTEND;VALUE=DATE:20270101");
    expect(text).toContain("DESCRIPTION:một\\nhai");
    expect(text.replace(/\r\n /g, "")).toContain("cà phê\\, trà\\; và");
    for (const line of text.split("\r\n"))
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
});
