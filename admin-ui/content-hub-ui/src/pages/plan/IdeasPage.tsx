import { useState } from "react";
import { BsCalendar3, BsPlusLg, BsSearch } from "react-icons/bs";
import Button, { IconButton } from "../../components/admin/Button";
import PageHeader from "../../components/admin/PageHeader";
import { matchesText } from "../../config/features";
import PlanDialog from "../../features/plan/PlanDialog";
import PlanReminder from "../../features/plan/PlanReminder";
import { showDate, toDay } from "../../features/plan/planDates";
import {
  movePlan,
  newPlan,
  STAGES,
  topicColor,
  type Plan,
  type Stage,
} from "../../features/plan/planStore";
import usePlans from "../../features/plan/usePlans";
import SoonShelf from "../../components/ui/SoonShelf";
import "./Plan.css";

const HINTS: Record<Stage, string> = {
  idea: "Nghĩ ra gì thì ghi vào đây.",
  writing: "Kéo ý tưởng sang đây khi bắt đầu viết.",
  review: "Bài đã gửi và đang chờ duyệt.",
  published: "Bài đã lên trang.",
};

export default function IdeasPage() {
  const { plans, store, save, remove, notify, toast } = usePlans();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [editing, setEditing] = useState<Plan | null>(null);
  const [over, setOver] = useState("");
  const today = toDay(new Date());

  const topics = [...new Set(plans.map((plan) => plan.topic).filter(Boolean))];
  // Chủ đề đang lọc có thể vừa bị xóa hết
  const current = topics.includes(topic) ? topic : "";
  const shown = plans.filter(
    (plan) =>
      (!current || plan.topic === current) &&
      matchesText(`${plan.title} ${plan.note} ${plan.topic}`, query),
  );

  const move = (id: string, stage: Stage, beforeId?: string) => {
    setOver("");
    const plan = plans.find((item) => item.id === id);
    if (!plan) return;
    const before = plans;
    if (
      store((list) => movePlan(list, id, stage, beforeId)) &&
      plan.stage !== stage
    )
      notify(`Đã chuyển sang ${STAGES[stage]}`, "success", {
        label: "Hoàn tác",
        run: () => store(() => before),
      });
  };

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title="Bảng ý tưởng"
        description="Theo dõi bài từ ý tưởng đến lúc đăng. Chỉ lưu trên trình duyệt này."
      >
        <Button
          variant="primary"
          icon={<BsPlusLg aria-hidden />}
          onClick={() => setEditing(newPlan({ topic: current }))}
        >
          Thêm ý tưởng
        </Button>
      </PageHeader>

      <PlanReminder plans={plans} onOpen={setEditing} />

      {plans.length > 0 && (
        <div className="pn-bar">
          <label className="pn-search">
            <span className="ad-sr">Tìm ý tưởng</span>
            <BsSearch aria-hidden />
            <input
              type="search"
              className="ad-input"
              placeholder="Tìm ý tưởng"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          {topics.length > 0 && (
            <select
              className="ad-input"
              aria-label="Chủ đề"
              value={current}
              onChange={(event) => setTopic(event.target.value)}
            >
              <option value="">Mọi chủ đề</option>
              {topics.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          )}
        </div>
      )}

      <div className="pn-columns">
        {(Object.keys(STAGES) as Stage[]).map((stage) => {
          const list = shown.filter((plan) => plan.stage === stage);
          return (
            <section
              key={stage}
              aria-labelledby={`pn-${stage}`}
              data-over={over === stage || undefined}
              onDragOver={(event) => {
                event.preventDefault();
                if (over !== stage) setOver(stage);
              }}
              onDragLeave={(event) => {
                if (
                  !event.currentTarget.contains(
                    event.relatedTarget as Node | null,
                  )
                )
                  setOver("");
              }}
              onDrop={(event) => {
                event.preventDefault();
                const target = (
                  event.target as HTMLElement
                ).closest<HTMLElement>("[data-plan]");
                move(
                  event.dataTransfer.getData("text/plain"),
                  stage,
                  target?.dataset.plan,
                );
              }}
            >
              <header>
                <h2 id={`pn-${stage}`}>{STAGES[stage]}</h2>
                <span>{list.length}</span>
                <IconButton
                  label={`Thêm vào ${STAGES[stage]}`}
                  onClick={() => setEditing(newPlan({ stage, topic: current }))}
                >
                  <BsPlusLg />
                </IconButton>
              </header>
              <ul>
                {list.map((plan) => (
                  <li
                    key={plan.id}
                    className="ad-card"
                    data-plan={plan.id}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData("text/plain", plan.id);
                      event.dataTransfer.effectAllowed = "move";
                    }}
                  >
                    {plan.topic && (
                      <span className={`pn-topic is-${topicColor(plan.topic)}`}>
                        {plan.topic}
                      </span>
                    )}
                    <button
                      type="button"
                      className="pn-open"
                      onClick={() => setEditing(plan)}
                    >
                      {plan.title}
                    </button>
                    {plan.note && <p>{plan.note}</p>}
                    <footer>
                      {plan.due && (
                        <time
                          dateTime={plan.due}
                          data-late={
                            (plan.due < today && stage !== "published") ||
                            undefined
                          }
                        >
                          <BsCalendar3 aria-hidden />
                          {showDate(plan.due, {
                            day: "numeric",
                            month: "numeric",
                          })}
                          {plan.due < today &&
                            stage !== "published" &&
                            ", trễ hạn"}
                        </time>
                      )}
                      <select
                        aria-label={`Trạng thái của ${plan.title}`}
                        value={stage}
                        onChange={(event) =>
                          move(plan.id, event.target.value as Stage)
                        }
                      >
                        {Object.entries(STAGES).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </footer>
                  </li>
                ))}
              </ul>
              {list.length === 0 && (
                <p className="pn-empty">
                  {query || current ? "Không có gì khớp." : HINTS[stage]}
                </p>
              )}
            </section>
          );
        })}
      </div>

      <SoonShelf place="ideas" />
      {editing && (
        <PlanDialog
          plan={editing}
          isNew={!plans.some(({ id }) => id === editing.id)}
          topics={topics}
          onSave={save}
          onDelete={remove}
          onClose={() => setEditing(null)}
        />
      )}
      {toast}
    </div>
  );
}
