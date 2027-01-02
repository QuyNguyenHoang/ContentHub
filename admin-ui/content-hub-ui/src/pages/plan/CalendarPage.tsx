import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BsCalendarPlus,
  BsChevronLeft,
  BsChevronRight,
  BsPlusLg,
} from "react-icons/bs";
import Button, { IconButton } from "../../components/admin/Button";
import PageHeader from "../../components/admin/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import FilterTabs from "../../components/ui/FilterTabs";
import PlanDialog from "../../features/plan/PlanDialog";
import PlanReminder from "../../features/plan/PlanReminder";
import {
  addDays,
  addMonths,
  isDay,
  monthOf,
  showDate,
  toDay,
  weekOf,
} from "../../features/plan/planDates";
import {
  newPlan,
  plansOn,
  setDue,
  STAGES,
  toIcs,
  topicColor,
  type Plan,
} from "../../features/plan/planStore";
import usePlans from "../../features/plan/usePlans";
import { downloadText } from "../../services/download";
import SoonShelf from "../../components/ui/SoonShelf";
import "./Plan.css";

const VIEWS = { month: "Tháng", week: "Tuần", list: "Danh sách" } as const;
type View = keyof typeof VIEWS;

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const MAX_SHOWN = 3;

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

export default function CalendarPage() {
  const [params, setParams] = useSearchParams();
  const today = toDay(new Date());
  const wantedDay = params.get("day");
  const day = isDay(wantedDay) ? wantedDay : today;
  const wantedView = params.get("view") ?? "";
  const view: View = Object.hasOwn(VIEWS, wantedView)
    ? (wantedView as View)
    : "month";
  const { plans, store, save, remove, notify, toast } = usePlans();
  const [editing, setEditing] = useState<Plan | null>(null);
  const [over, setOver] = useState("");

  const go = (part: { day?: string; view?: View }) =>
    setParams({ view, day, ...part }, { replace: true });
  const step = (direction: number) =>
    go({
      day:
        view === "week"
          ? addDays(day, direction * 7)
          : addMonths(day, direction),
    });

  const days = view === "week" ? weekOf(day) : monthOf(day);
  const month = day.slice(0, 7);
  const dated = plans
    .filter(({ due }) => due.startsWith(month))
    .sort((a, b) => a.due.localeCompare(b.due));
  const waiting = plans.filter(
    ({ due, stage }) => !due && stage !== "published",
  );
  const chosen = plansOn(plans, day);

  const title =
    view === "week"
      ? `${showDate(days[0], { day: "numeric", month: "numeric" })} đến ${showDate(days[6], { day: "numeric", month: "numeric", year: "numeric" })}`
      : capitalize(showDate(day, { month: "long", year: "numeric" }));

  const drop = (id: string, target: string) => {
    setOver("");
    const plan = plans.find((item) => item.id === id);
    if (!plan || plan.due === target) return;
    if (store((current) => setDue(current, id, target)))
      notify(
        `Đã chuyển sang ${showDate(target, { day: "numeric", month: "numeric" })}`,
        "success",
        {
          label: "Hoàn tác",
          run: () => store((current) => setDue(current, id, plan.due)),
        },
      );
  };

  const chip = (plan: Plan) => (
    <button
      key={plan.id}
      type="button"
      className={`pn-chip is-${plan.topic ? topicColor(plan.topic) : 0}`}
      draggable
      title={`${plan.title}, ${STAGES[plan.stage]}`}
      data-done={plan.stage === "published" || undefined}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", plan.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      onClick={() => setEditing(plan)}
    >
      {plan.title}
    </button>
  );

  const row = (plan: Plan) => (
    <li key={plan.id}>
      {chip(plan)}
      <small>
        {STAGES[plan.stage]}
        {plan.topic && ` · ${plan.topic}`}
      </small>
    </li>
  );

  const canExport = plans.some(
    ({ due, stage }) => due && stage !== "published",
  );

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title="Lịch nội dung"
        description="Lên kế hoạch viết theo ngày. Chỉ lưu trên trình duyệt này."
      >
        <Button
          icon={<BsCalendarPlus aria-hidden />}
          disabled={!canExport}
          onClick={() => {
            downloadText(
              "lich-noi-dung.ics",
              toIcs(plans, new Date()),
              "text/calendar",
            );
            notify("Mở file vừa tải để thêm vào lịch điện thoại");
          }}
        >
          Xuất ra lịch
        </Button>
        <Button
          variant="primary"
          icon={<BsPlusLg aria-hidden />}
          onClick={() => setEditing(newPlan({ due: day }))}
        >
          Thêm ý tưởng
        </Button>
      </PageHeader>

      <PlanReminder plans={plans} onOpen={setEditing} />

      <div className="pn-bar">
        <h2 aria-live="polite">{title}</h2>
        <IconButton label="Trước" onClick={() => step(-1)}>
          <BsChevronLeft />
        </IconButton>
        <IconButton label="Sau" onClick={() => step(1)}>
          <BsChevronRight />
        </IconButton>
        <Button onClick={() => go({ day: today })} disabled={day === today}>
          Hôm nay
        </Button>
        <FilterTabs
          label="Kiểu xem"
          value={view}
          onChange={(next) => go({ view: next })}
          options={(Object.keys(VIEWS) as View[]).map((value) => ({
            value,
            label: VIEWS[value],
          }))}
        />
      </div>

      {view === "list" ? (
        <section className="ad-card">
          {dated.length > 0 ? (
            <ul className="pn-rows">
              {dated.map((plan) => (
                <li key={plan.id}>
                  <time dateTime={plan.due}>
                    {showDate(plan.due, {
                      weekday: "short",
                      day: "numeric",
                      month: "numeric",
                    })}
                  </time>
                  {chip(plan)}
                  <small>
                    {STAGES[plan.stage]}
                    {plan.topic && ` · ${plan.topic}`}
                  </small>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Tháng này chưa có gì"
              hint="Thêm ý tưởng và đặt hạn chót để thấy ở đây."
            >
              <Button onClick={() => setEditing(newPlan({ due: day }))}>
                Thêm ý tưởng
              </Button>
            </EmptyState>
          )}
        </section>
      ) : (
        <div className="pn-board">
          <div className={`ad-card pn-month is-${view}`}>
            <div className="pn-weekdays" aria-hidden>
              {WEEKDAYS.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </div>
            <ul>
              {days.map((item) => {
                const list = plansOn(plans, item);
                const shown = view === "week" ? list : list.slice(0, MAX_SHOWN);
                return (
                  <li
                    key={item}
                    data-out={!item.startsWith(month) || undefined}
                    data-today={item === today || undefined}
                    data-chosen={item === day || undefined}
                    data-over={item === over || undefined}
                    onDragOver={(event) => {
                      event.preventDefault();
                      if (over !== item) setOver(item);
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
                      drop(event.dataTransfer.getData("text/plain"), item);
                    }}
                  >
                    <button
                      type="button"
                      className="pn-day"
                      aria-current={item === day ? "date" : undefined}
                      aria-label={`${showDate(item, { weekday: "long", day: "numeric", month: "long" })}, ${list.length} việc`}
                      onClick={() => go({ day: item })}
                    >
                      <span>{Number(item.slice(8))}</span>
                      {list.length > 0 && <i>{list.length}</i>}
                    </button>
                    {shown.map(chip)}
                    {list.length > shown.length && (
                      <small>và {list.length - shown.length} việc khác</small>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <aside>
            <section className="ad-card pn-side" aria-labelledby="pn-chosen">
              <h2 id="pn-chosen">
                {capitalize(
                  showDate(day, {
                    weekday: "long",
                    day: "numeric",
                    month: "numeric",
                  }),
                )}
              </h2>
              {chosen.length > 0 ? (
                <ul>{chosen.map(row)}</ul>
              ) : (
                <p>Chưa có việc nào.</p>
              )}
            </section>
            <section className="ad-card pn-side" aria-labelledby="pn-waiting">
              <h2 id="pn-waiting">Chưa xếp ngày</h2>
              {waiting.length > 0 ? (
                <>
                  <ul>{waiting.slice(0, 8).map(row)}</ul>
                  {waiting.length > 8 && (
                    <Link className="ad-link" to="/ideas">
                      Xem cả {waiting.length} ý tưởng
                    </Link>
                  )}
                </>
              ) : (
                <p>Ý tưởng chưa có hạn chót sẽ nằm ở đây.</p>
              )}
            </section>
          </aside>
        </div>
      )}

      <SoonShelf place="calendar" />
      {editing && (
        <PlanDialog
          plan={editing}
          isNew={!plans.some(({ id }) => id === editing.id)}
          topics={[...new Set(plans.map(({ topic }) => topic).filter(Boolean))]}
          onSave={save}
          onDelete={remove}
          onClose={() => setEditing(null)}
        />
      )}
      {toast}
    </div>
  );
}
