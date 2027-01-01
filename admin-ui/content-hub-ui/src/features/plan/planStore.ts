import { createLocalStore } from "../../services/localStore";
import { addDays, isDay } from "./planDates";

export const STAGES = {
  idea: "Ý tưởng",
  writing: "Đang viết",
  review: "Chờ duyệt",
  published: "Đã đăng",
} as const;

export type Stage = keyof typeof STAGES;

export interface Plan {
  id: string;
  title: string;
  note: string;
  topic: string;
  stage: Stage;
  /** Hạn chót "YYYY-MM-DD", trống là chưa đặt. */
  due: string;
  createdAt: string;
}

export const newPlan = (part: Partial<Plan> = {}): Plan => ({
  id: crypto.randomUUID(),
  title: "",
  note: "",
  topic: "",
  stage: "idea",
  due: "",
  createdAt: new Date().toISOString(),
  ...part,
});

const isPlan = (value: unknown): value is Plan => {
  const plan = value as Plan | null;
  return (
    [plan?.id, plan?.title, plan?.note, plan?.topic, plan?.createdAt].every(
      (text) => typeof text === "string",
    ) &&
    plan !== null &&
    Object.hasOwn(STAGES, plan.stage) &&
    (plan.due === "" || isDay(plan.due))
  );
};

export const isPlans = (value: unknown): value is Plan[] =>
  Array.isArray(value) && value.every(isPlan);

export const planStore = createLocalStore<Plan[]>("plans", [], isPlans, {
  perUser: true,
});

/** Đưa thẻ sang cột khác, đứng trước `beforeId` hoặc ở cuối cột. */
export const movePlan = (
  plans: Plan[],
  id: string,
  stage: Stage,
  beforeId?: string,
): Plan[] => {
  const plan = plans.find((item) => item.id === id);
  if (!plan || id === beforeId) return plans;
  const rest = plans.filter((item) => item.id !== id);
  const at = rest.findIndex((item) => item.id === beforeId);
  const index = at === -1 ? rest.length : at;
  return [...rest.slice(0, index), { ...plan, stage }, ...rest.slice(index)];
};

export const setDue = (plans: Plan[], id: string, due: string): Plan[] =>
  plans.map((plan) => (plan.id === id ? { ...plan, due } : plan));

export const plansOn = (plans: Plan[], day: string) =>
  plans.filter(({ due }) => due === day);

/** Việc đến hạn mà chưa đăng, để nhắc ở đầu trang. */
export const readReminders = (plans: Plan[], today: string) => {
  const open = plans.filter(({ due, stage }) => due && stage !== "published");
  return {
    late: open.filter(({ due }) => due < today),
    today: open.filter(({ due }) => due === today),
  };
};

const TOPIC_COLORS = 6;

/** Cùng một chủ đề luôn ra cùng một màu, thêm bớt chủ đề khác không làm đổi. */
export const topicColor = (topic: string) => {
  let hash = 0;
  for (const char of topic.trim().toLowerCase())
    hash = (hash * 31 + char.codePointAt(0)!) % 9973;
  return (hash % TOPIC_COLORS) + 1;
};

const escapeIcs = (text: string) =>
  text.replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\r?\n/g, "\\n");

/** Chuẩn iCalendar giới hạn mỗi dòng 75 byte, dòng dài phải ngắt và thụt vào. */
const foldLine = (line: string) => {
  const encoder = new TextEncoder();
  let size = 0;
  let result = "";
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (size + bytes > 74) {
      result += "\r\n ";
      size = 1;
    }
    result += char;
    size += bytes;
  }
  return result;
};

/** File .ics để thêm hạn chót vào lịch điện thoại, nhắc lúc 9 giờ sáng. */
export const toIcs = (plans: Plan[], now: Date) => {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, "");
  const events = plans
    .filter(({ due, stage }) => due && stage !== "published")
    .flatMap(({ id, title, note, due }) => [
      "BEGIN:VEVENT",
      `UID:${id}@contenthub`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${due.replaceAll("-", "")}`,
      `DTEND;VALUE=DATE:${addDays(due, 1).replaceAll("-", "")}`,
      `SUMMARY:${escapeIcs(title)}`,
      ...(note ? [`DESCRIPTION:${escapeIcs(note)}`] : []),
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcs(title)}`,
      "TRIGGER:PT9H",
      "END:VALARM",
      "END:VEVENT",
    ]);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ContentHub//Plans//VI",
    ...events,
    "END:VCALENDAR",
    "",
  ]
    .map(foldLine)
    .join("\r\n");
};
