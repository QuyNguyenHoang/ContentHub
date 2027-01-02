import { useState } from "react";
import { BsTools } from "react-icons/bs";
import { Link, useSearchParams } from "react-router-dom";
import Badge from "../../components/admin/Badge";
import Button from "../../components/admin/Button";
import PageHeader from "../../components/admin/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import FilterTabs from "../../components/ui/FilterTabs";
import {
  filterProjects,
  groupByYear,
  STATUSES,
  type Project,
  type ProjectFilter,
} from "../../features/projects/projectStore";
import useProjects from "../../features/projects/useProjects";
import { readLink } from "../../features/cv/cvStore";
import SoonShelf from "../../components/ui/SoonShelf";
import "./Career.css";

const FILTERS: { name: keyof ProjectFilter; label: string }[] = [
  { name: "tech", label: "Mọi công nghệ" },
  { name: "kind", label: "Mọi loại" },
  { name: "year", label: "Mọi năm" },
  { name: "status", label: "Mọi trạng thái" },
];

const VIEWS = [
  { value: "grid", label: "Lưới" },
  { value: "timeline", label: "Theo năm" },
] as const;

const readValues = (projects: Project[], name: keyof ProjectFilter) =>
  [
    ...new Set(
      projects.flatMap((project) =>
        name === "tech" ? project.tech : [project[name]],
      ),
    ),
  ]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));

function ProjectCard({ project }: { project: Project }) {
  const image = readLink(project.imageUrl);
  return (
    <article className="ad-card pr-card">
      {image && <img src={image.href} alt="" loading="lazy" />}
      <div>
        <h3>
          <Link to={`/projects/${project.slug}`}>{project.name}</Link>
        </h3>
        {project.role && <p className="pr-role">{project.role}</p>}
        {(project.description || project.context) && (
          <p>{project.description || project.context}</p>
        )}
        {project.tech.length > 0 && (
          <ul className="pr-tech">
            {project.tech.slice(0, 6).map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        )}
        <footer>
          {project.status !== "done" && (
            <Badge tone="info">{STATUSES[project.status]}</Badge>
          )}
          <small>
            {[project.kind, project.year].filter(Boolean).join(", ")}
          </small>
        </footer>
      </div>
    </article>
  );
}

export default function ProjectsPage() {
  const { projects, state, reload } = useProjects();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<(typeof VIEWS)[number]["value"]>("grid");
  const filter = Object.fromEntries(
    FILTERS.map(({ name }) => [name, params.get(name) ?? ""]),
  ) as unknown as ProjectFilter;
  const filtering = Object.values(filter).some(Boolean);
  const shown = filterProjects(projects, filter);
  const grid = (list: Project[]) => (
    <div className="pr-grid">
      {list.map((project) => (
        <ProjectCard key={project.slug} project={project} />
      ))}
    </div>
  );

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title="Dự án"
        description="Lấy từ hồ sơ nghề nghiệp. Mở từng dự án để kể thêm và trình chiếu."
      >
        <Link className="ad-btn is-primary" to="/portfolio">
          Thêm dự án trong hồ sơ
        </Link>
      </PageHeader>

      {state === "loading" && projects.length === 0 ? (
        <div className="pr-grid" aria-busy="true" aria-label="Đang tải dự án">
          {[1, 2, 3].map((key) => (
            <div key={key} className="ad-card pr-wait" />
          ))}
        </div>
      ) : state === "error" ? (
        <section className="ad-card">
          <EmptyState
            title="Chưa tải được dự án"
            hint="Kiểm tra mạng rồi thử lại."
          >
            <Button onClick={() => void reload()}>Thử lại</Button>
          </EmptyState>
        </section>
      ) : projects.length === 0 ? (
        <section className="ad-card">
          <EmptyState
            icon={<BsTools aria-hidden />}
            title="Hồ sơ của bạn chưa có dự án nào"
            hint="Thêm dự án trong hồ sơ nghề nghiệp, sau đó quay lại đây để kể chi tiết."
          >
            <Link className="ad-btn" to="/portfolio">
              Mở hồ sơ
            </Link>
          </EmptyState>
        </section>
      ) : (
        <>
          <div className="cb-bar pr-filters">
            {FILTERS.map(({ name, label }) => {
              const values = readValues(projects, name);
              if (values.length === 0) return null;
              return (
                <select
                  key={name}
                  className="ad-input"
                  aria-label={label}
                  value={filter[name]}
                  onChange={(event) =>
                    setParams(
                      (current) => {
                        const next = new URLSearchParams(current);
                        if (event.target.value)
                          next.set(name, event.target.value);
                        else next.delete(name);
                        return next;
                      },
                      { replace: true },
                    )
                  }
                >
                  <option value="">{label}</option>
                  {values.map((value) => (
                    <option key={value} value={value}>
                      {name === "status"
                        ? STATUSES[value as Project["status"]]
                        : value}
                    </option>
                  ))}
                </select>
              );
            })}
            {filtering && (
              <Button
                variant="ghost"
                onClick={() => setParams({}, { replace: true })}
              >
                Bỏ lọc
              </Button>
            )}
            <FilterTabs
              label="Kiểu xem"
              options={[...VIEWS]}
              value={view}
              onChange={setView}
            />
          </div>
          {shown.length === 0 ? (
            <section className="ad-card">
              <EmptyState title="Không có dự án nào khớp bộ lọc" />
            </section>
          ) : view === "grid" ? (
            grid(shown)
          ) : (
            groupByYear(shown).map(([year, list]) => (
              <section key={year} className="pr-year">
                <h2>{year || "Chưa ghi năm"}</h2>
                {grid(list)}
              </section>
            ))
          )}
        </>
      )}
      <SoonShelf place="projects" />
    </div>
  );
}
