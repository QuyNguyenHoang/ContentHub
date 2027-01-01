import { useState } from "react";
import type { Bucket } from "../../features/dashboard/dashboardData";

interface Props {
  title: string;
  buckets: Bucket[];
}

/** Trần của trục: số chẵn gần nhất phía trên, để vạch giữa luôn là số nguyên. */
const ceiling = (max: number) => {
  if (max <= 2) return 2;
  const step = 10 ** Math.floor(Math.log10(max));
  const nice = [1, 2, 4, 6, 8, 10].find((n) => n * step >= max)! * step;
  return nice % 2 ? nice + 1 : nice;
};

export default function ActivityChart({ title, buckets }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const total = buckets.reduce((sum, { value }) => sum + value, 0);
  const top = ceiling(Math.max(...buckets.map(({ value }) => value)));
  const last = buckets.length - 1;
  const point = active === null ? null : buckets[active];

  return (
    <figure className="ad-chart">
      <figcaption>
        <span>{title}</span>
        <strong>{total.toLocaleString("vi-VN")}</strong>
      </figcaption>
      <div className="ad-chart-plot" aria-hidden>
        <ol className="ad-chart-axis">
          {[top, top / 2, 0].map((value) => (
            <li key={value}>{value.toLocaleString("vi-VN")}</li>
          ))}
        </ol>
        <div className="ad-chart-bars" onPointerLeave={() => setActive(null)}>
          {buckets.map(({ label, value }, index) => (
            <span
              key={label}
              className={active === index ? "is-active" : undefined}
              onPointerEnter={() => setActive(index)}
              onPointerDown={() => setActive(index)}
            >
              <i style={{ height: `${(value / top) * 100}%` }} />
            </span>
          ))}
          {point && active !== null && (
            <div
              className="ad-chart-tip"
              style={{
                left: `${((active + 0.5) / buckets.length) * 100}%`,
                translate: `${-(active / Math.max(1, last)) * 100}% 0`,
              }}
            >
              <strong>{point.value.toLocaleString("vi-VN")}</strong>
              {point.label}
            </div>
          )}
        </div>
        <div className="ad-chart-dates">
          <span>{buckets[0].label}</span>
          <span>{buckets[Math.floor(last / 2)].label}</span>
          <span>{buckets[last].label}</span>
        </div>
      </div>
      <details>
        <summary>Show as table</summary>
        <div className="ad-chart-table">
          <table className="ad-table" aria-label={title}>
            <thead>
              <tr>
                <th>Date</th>
                <th className="is-number">{title}</th>
              </tr>
            </thead>
            <tbody>
              {[...buckets].reverse().map(({ label, value }) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td className="is-number">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
