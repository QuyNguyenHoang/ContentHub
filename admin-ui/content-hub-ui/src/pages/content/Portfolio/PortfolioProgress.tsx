import { BsCheckCircleFill, BsCircle } from "react-icons/bs";
import type { getChecks } from "./portfolioForm";

interface Props {
  checks: ReturnType<typeof getChecks>;
  onSelect: (id: string) => void;
}

export default function PortfolioProgress({ checks, onSelect }: Props) {
  const done = checks.filter((check) => check.done).length;
  const percent = Math.round((done / checks.length) * 100);
  const complete = done === checks.length;

  return (
    <section className="pf-card pf-progress" aria-labelledby="progress-title">
      <header>
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <circle cx="22" cy="22" r="19" pathLength={100} />
          <circle
            cx="22"
            cy="22"
            r="19"
            pathLength={100}
            strokeDasharray={`${percent} 100`}
          />
        </svg>
        <div>
          <h2 id="progress-title">
            {complete ? "Portfolio complete" : `${percent}% complete`}
          </h2>
          <p>
            {complete
              ? "Keep it up to date."
              : `${checks.length - done} ${checks.length - done === 1 ? "step" : "steps"} left`}
          </p>
        </div>
      </header>
      <ul>
        {checks.map((check) => (
          <li key={check.label}>
            <button
              type="button"
              className={check.done ? "is-done" : undefined}
              onClick={() => onSelect(check.section)}
            >
              {check.done ? (
                <BsCheckCircleFill aria-label="Done" />
              ) : (
                <BsCircle aria-label="Not done" />
              )}
              {check.label}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
