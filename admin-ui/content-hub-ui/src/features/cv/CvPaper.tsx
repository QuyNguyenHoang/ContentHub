import type { CSSProperties } from "react";
import {
  FONTS,
  readLink,
  sectionInfo,
  showLevel,
  showPeriod,
  type Cv,
  type CvSection,
} from "./cvStore";
import "./CvPaper.css";

/** Các phần ngắn nằm ở cột nhỏ của mẫu hai cột. */
const SIDE = ["skills", "languages", "certificates"];
const SHORT = ["skills", "languages"];

const Lines = ({ text }: { text: string }) => {
  const lines = text.split("\n").filter((line) => line.trim());
  const isList = (line: string) => /^\s*[-•*]\s+/.test(line);
  if (lines.length > 0 && lines.every(isList))
    return (
      <ul>
        {lines.map((line, index) => (
          <li key={index}>{line.replace(/^\s*[-•*]\s+/, "")}</li>
        ))}
      </ul>
    );
  return <p>{text}</p>;
};

function Section({ cv, section }: { cv: Cv; section: CvSection }) {
  const info = sectionInfo(section.key);
  return (
    <section className={`cv-${section.key}`}>
      <h2>{info[cv.lang]}</h2>
      {section.key === "summary" ? (
        <Lines text={cv.summary} />
      ) : SHORT.includes(section.key) ? (
        <ul className="cv-short">
          {section.items.map((item) => (
            <li key={item.id}>
              <b>{item.title}</b>
              {item.subtitle && (
                <span>{showLevel(item.subtitle, cv.lang)}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        section.items.map((item) => (
          <article key={item.id}>
            <header>
              <h3>{item.title}</h3>
              <time>{showPeriod(item, cv.lang, info.time === "single")}</time>
              {item.subtitle && <p>{item.subtitle}</p>}
            </header>
            {item.text && <Lines text={item.text} />}
          </article>
        ))
      )}
    </section>
  );
}

/** Tờ CV khổ A4. Bản xem trước và bản in cùng dùng component này. */
export default function CvPaper({ cv }: { cv: Cv }) {
  const { person } = cv;
  const shown = cv.sections.filter(
    ({ key, hidden, items }) =>
      !hidden &&
      (key === "summary"
        ? cv.summary.trim()
        : items.some(({ title }) => title.trim())),
  );
  const render = (sections: CvSection[]) =>
    sections.map((section) => (
      <Section key={section.key} cv={cv} section={section} />
    ));
  const links = [person.website, person.github, person.linkedin]
    .map(readLink)
    .filter((link) => link !== null);

  return (
    <article
      className={`cv-paper is-${cv.template}`}
      lang={cv.lang}
      style={
        {
          "--cv-color": cv.color,
          fontFamily: FONTS[cv.font].css,
        } as CSSProperties
      }
    >
      <header className="cv-head">
        <h1>{person.fullName || "Họ và tên"}</h1>
        {person.headline && <p>{person.headline}</p>}
        <ul>
          {person.email && (
            <li>
              <a href={`mailto:${person.email}`}>{person.email}</a>
            </li>
          )}
          {person.phone && <li>{person.phone}</li>}
          {person.location && <li>{person.location}</li>}
          {links.map(({ href, label }) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noreferrer">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </header>
      {cv.template === "sidebar" ? (
        <div className="cv-columns">
          <div>{render(shown.filter(({ key }) => !SIDE.includes(key)))}</div>
          <aside>{render(shown.filter(({ key }) => SIDE.includes(key)))}</aside>
        </div>
      ) : (
        render(shown)
      )}
    </article>
  );
}
