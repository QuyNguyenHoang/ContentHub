import { useEffect, useState } from "react";
import {
  BsBoxArrowUpRight,
  BsEasel,
  BsGithub,
  BsPencil,
  BsStarFill,
} from "react-icons/bs";
import { Link, useParams } from "react-router-dom";
import Badge from "../../components/admin/Badge";
import Button from "../../components/admin/Button";
import PageHeader from "../../components/admin/PageHeader";
import useToast from "../../components/common/useToast";
import EmptyState from "../../components/ui/EmptyState";
import PageLoading from "../../components/ui/PageLoading";
import { readLink } from "../../features/cv/cvStore";
import ProjectDialog from "../../features/projects/ProjectDialog";
import ProjectSlides from "../../features/projects/ProjectSlides";
import {
  findRelated,
  readRepo,
  STATUSES,
  STORY,
  STORY_KEYS,
} from "../../features/projects/projectStore";
import { readStars } from "../../features/projects/stars";
import useProjects from "../../features/projects/useProjects";
import "./Career.css";

export default function ProjectPage() {
  const { slug } = useParams();
  const { projects, lost, state, reload } = useProjects();
  const [editing, setEditing] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [stars, setStars] = useState<{ repo: string; count: number } | null>(
    null,
  );
  const { notify, toast } = useToast();
  const project = projects.find((item) => item.slug === slug);
  const repo = readRepo(project?.url ?? null);

  useEffect(() => {
    if (!repo) return;
    const controller = new AbortController();
    void readStars(repo, controller.signal).then(
      (count) => count !== null && setStars({ repo, count }),
    );
    return () => controller.abort();
  }, [repo]);

  if (!project)
    return state === "loading" ? (
      <PageLoading />
    ) : (
      <div className="ux-page ad-page">
        <section className="ad-card">
          <EmptyState
            title={
              state === "error"
                ? "Chưa tải được dự án"
                : "Không tìm thấy dự án này"
            }
            hint={
              state === "error"
                ? "Kiểm tra mạng rồi thử lại."
                : "Có thể dự án đã đổi tên hoặc bị xóa khỏi hồ sơ."
            }
          >
            {state === "error" ? (
              <Button onClick={() => void reload()}>Thử lại</Button>
            ) : (
              <Link className="ad-btn" to="/projects">
                Xem mọi dự án
              </Link>
            )}
          </EmptyState>
        </section>
      </div>
    );

  const story = STORY_KEYS.filter((key) => project[key].trim());
  const url = readLink(project.url ?? "");
  const demo = readLink(project.demoUrl);
  const image = readLink(project.imageUrl);
  const related = findRelated(projects, project);

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title={project.name}
        description={project.description ?? undefined}
      >
        <Button
          icon={<BsPencil aria-hidden />}
          onClick={() => setEditing(true)}
        >
          Kể chi tiết
        </Button>
        <Button
          variant="primary"
          icon={<BsEasel aria-hidden />}
          onClick={() => setPresenting(true)}
        >
          Trình chiếu
        </Button>
      </PageHeader>

      <div className="pr-layout">
        <div className="ad-card pr-story">
          {image && <img src={image.href} alt={`Ảnh của ${project.name}`} />}
          {story.length === 0 ? (
            <EmptyState
              title="Chưa có phần kể chi tiết"
              hint="Viết về vấn đề, cách bạn giải quyết và kết quả. Đây là phần nhà tuyển dụng hay hỏi nhất."
            >
              <Button onClick={() => setEditing(true)}>Viết ngay</Button>
            </EmptyState>
          ) : (
            story.map((key) => (
              <section key={key}>
                <h2>{STORY[key].label}</h2>
                <p>{project[key]}</p>
              </section>
            ))
          )}
        </div>

        <aside className="ad-card pr-facts">
          <dl>
            {[
              ["Vai trò", project.role],
              ["Loại", project.kind],
              ["Năm", project.year],
              ["Người tham gia", project.members],
            ].map(
              ([label, value]) =>
                value && (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ),
            )}
            <div>
              <dt>Trạng thái</dt>
              <dd>
                <Badge tone={project.status === "done" ? "success" : "info"}>
                  {STATUSES[project.status]}
                </Badge>
              </dd>
            </div>
          </dl>
          {project.tech.length > 0 && (
            <ul className="pr-tech" aria-label="Công nghệ">
              {project.tech.map((tech) => (
                <li key={tech}>
                  <Link to={`/projects?tech=${encodeURIComponent(tech)}`}>
                    {tech}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {url && (
            <a href={url.href} target="_blank" rel="noreferrer">
              {repo ? (
                <BsGithub aria-hidden />
              ) : (
                <BsBoxArrowUpRight aria-hidden />
              )}
              {repo ?? url.label}
              {stars?.repo === repo && (
                <span>
                  <BsStarFill aria-hidden />{" "}
                  {stars?.count.toLocaleString("vi-VN")} sao
                </span>
              )}
            </a>
          )}
          {demo && (
            <a href={demo.href} target="_blank" rel="noreferrer">
              <BsBoxArrowUpRight aria-hidden /> Xem demo
            </a>
          )}
          {related.length > 0 && (
            <section>
              <h2>Dự án liên quan</h2>
              {related.map((item) => (
                <Link key={item.slug} to={`/projects/${item.slug}`}>
                  {item.name}
                </Link>
              ))}
            </section>
          )}
        </aside>
      </div>

      {editing && (
        <ProjectDialog
          project={project}
          lost={lost}
          onSaved={() => notify("Đã lưu trên trình duyệt này")}
          onClose={() => setEditing(false)}
        />
      )}
      {presenting && (
        <ProjectSlides project={project} onClose={() => setPresenting(false)} />
      )}
      {toast}
    </div>
  );
}
