import { useState } from "react";
import { BsPlusLg, BsStars, BsX } from "react-icons/bs";
import type { SkillLevel } from "../../../api/content/portfolio.api";
import { LIMITS, SKILL_LEVELS, type PortfolioForm } from "./portfolioForm";

interface Props {
  skills: PortfolioForm["skills"];
  onChange: (skills: PortfolioForm["skills"]) => void;
}

export default function PortfolioSkills({ skills, onChange }: Props) {
  const [name, setName] = useState("");
  const [level, setLevel] = useState<SkillLevel>("Intermediate");

  const trimmed = name.trim();
  const duplicate = skills.some(
    (skill) => skill.name.toLowerCase() === trimmed.toLowerCase(),
  );
  const canAdd =
    Boolean(trimmed) && !duplicate && skills.length < LIMITS.skills;

  const add = () => {
    if (!canAdd) return;
    onChange([...skills, { name: trimmed, level }]);
    setName("");
  };

  return (
    <section id="skills" className="pf-card" aria-labelledby="skills-title">
      <header className="pf-card-head">
        <div>
          <h2 id="skills-title">Skills</h2>
          <p>Put your strongest skills first.</p>
        </div>
      </header>

      <div className="pf-skill-add">
        <div className="pf-field">
          <label htmlFor="skill-name">Skill</label>
          <input
            id="skill-name"
            className="form-control"
            value={name}
            maxLength={60}
            autoComplete="off"
            placeholder="ASP.NET Core"
            aria-describedby={duplicate ? "skill-note" : undefined}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              // Bộ gõ tiếng Việt cũng dùng Enter, chỉ thêm khi đã gõ xong
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault();
                add();
              }
            }}
          />
        </div>
        <div className="pf-field">
          <label htmlFor="skill-level">Level</label>
          <select
            id="skill-level"
            className="form-select"
            value={level}
            onChange={(event) => setLevel(event.target.value as SkillLevel)}
          >
            {SKILL_LEVELS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="btn pf-soft"
          disabled={!canAdd}
          onClick={add}
        >
          <BsPlusLg aria-hidden="true" />
          Add skill
        </button>
      </div>
      {duplicate && (
        <small id="skill-note" className="pf-error">
          This skill is already in your list.
        </small>
      )}

      {skills.length === 0 ? (
        <div className="pf-empty">
          <BsStars aria-hidden="true" />
          <strong>No skills yet</strong>
          <p>Type one above and press Enter.</p>
        </div>
      ) : (
        <ul className="pf-skills">
          {skills.map((skill) => (
            <li key={skill.name}>
              <strong>{skill.name}</strong>
              <select
                aria-label={`Level of ${skill.name}`}
                value={skill.level}
                onChange={(event) =>
                  onChange(
                    skills.map((item) =>
                      item === skill
                        ? { ...item, level: event.target.value as SkillLevel }
                        : item,
                    ),
                  )
                }
              >
                {SKILL_LEVELS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
              <button
                type="button"
                aria-label={`Remove ${skill.name}`}
                onClick={() =>
                  onChange(skills.filter((item) => item !== skill))
                }
              >
                <BsX aria-hidden="true" />
              </button>
              <span
                className="pf-level"
                data-level={SKILL_LEVELS.indexOf(skill.level) + 1}
                aria-hidden="true"
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
