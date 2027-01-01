import { SECTIONS, type Cv } from "./cvStore";

const STOP = new Set(
  `about ability able across also and any apply applicant are based benefits best bonus business can
candidate career clean communication company competitive complex candidates day degree description
developer development direct engineer english environment etc every excellent experience experienced
familiar flexible for from full good great have has health help high hours hybrid including insurance
into job join junior knowledge level like location looking manager month more must need new not office
offer one onsite opportunity other our out own part people plus position preferred problem product
professional project projects provide related remote required requirement requirements responsibilities
responsible review role salary senior skill skills software strong such support system systems team
teams technical technologies technology that the their them they this time tools two understand
understanding using well when where which who will with within work working write written year years you
your hanoi vietnam hcm tphcm`.split(/\s+/),
);

/** Từ tiếng Việt viết không dấu như "trong", "cho". Từ kỹ thuật hiếm khi có dạng này. */
const VIETNAMESE =
  /^(ngh|ng|nh|th|tr|ch|kh|ph|gh|gi|qu|[bcdghklmnprstvx])?[aeiouy]{1,3}(ng|nh|ch|[cmnpt])?$/;
const SHORT_TECH = new Set([
  "git",
  "vue",
  "seo",
  "ios",
  "ai",
  "ui",
  "ux",
  "qa",
  "ci",
  "go",
]);

const normalize = (word: string) =>
  word.toLowerCase().replace(/(?<=\w{2})[.-]?js$/, "");

const readWords = (text: string) =>
  (text.match(/[\p{L}\d.#+-]+/gu) ?? [])
    .map((word) => word.replace(/^[-+]+|[.-]+$/g, ""))
    .filter(Boolean);

const isKeyword = (word: string) => {
  const lower = word.toLowerCase();
  if (!/^[\w.#+-]+$/.test(word) || !/[a-z]/i.test(word)) return false;
  if (STOP.has(lower)) return false;
  // Viết hoa toàn bộ: SQL, AWS, UI
  if (word.length > 1 && word === word.toUpperCase()) return true;
  if (SHORT_TECH.has(lower)) return word !== lower || lower === "git";
  if (/[#+.\d]/.test(word)) return word.length > 1;
  return word.length > 2 && !VIETNAMESE.test(lower);
};

/** Từ khóa kỹ thuật trong mô tả công việc, từ nhắc nhiều đứng trước. */
export const readKeywords = (text: string) => {
  const found = new Map<string, { word: string; count: number }>();
  for (const word of readWords(text)) {
    if (!isKeyword(word)) continue;
    const key = normalize(word);
    const entry = found.get(key);
    if (entry) entry.count += 1;
    else found.set(key, { word, count: 1 });
  }
  return [...found.values()]
    .sort((a, b) => b.count - a.count)
    .map(({ word }) => word)
    .slice(0, 40);
};

/** So với phần đang hiện trên CV, phần đã ẩn không tính. */
export const matchKeywords = (job: string, cv: Cv) => {
  const text = [
    cv.person.headline,
    ...cv.sections
      .filter(({ hidden }) => !hidden)
      .flatMap(({ key, items }) => [
        SECTIONS[key].en,
        ...(key === "summary" ? [cv.summary] : []),
        ...items.flatMap((item) => [item.title, item.subtitle, item.text]),
      ]),
  ].join(" \n ");
  const words = new Set(readWords(text).map(normalize));
  const all = readKeywords(job);
  return {
    found: all.filter((word) => words.has(normalize(word))),
    missing: all.filter((word) => !words.has(normalize(word))),
  };
};
