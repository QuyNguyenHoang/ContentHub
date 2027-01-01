import { BsAlarm } from "react-icons/bs";
import { showDate, toDay } from "./planDates";
import { readReminders, type Plan } from "./planStore";

interface Props {
  plans: Plan[];
  onOpen: (plan: Plan) => void;
}

/** Nhắc việc trễ hạn và đến hạn hôm nay. Không có thì không hiện gì. */
export default function PlanReminder({ plans, onOpen }: Props) {
  const { late, today } = readReminders(plans, toDay(new Date()));
  const all = [...late, ...today];
  if (all.length === 0) return null;
  return (
    <section className="pn-remind" aria-label="Nhắc việc">
      <BsAlarm aria-hidden />
      <strong>
        {[
          late.length > 0 && `${late.length} việc trễ hạn`,
          today.length > 0 && `${today.length} việc đến hạn hôm nay`,
        ]
          .filter(Boolean)
          .join(", ")}
      </strong>
      <ul>
        {all.slice(0, 4).map((plan) => (
          <li key={plan.id}>
            <button type="button" onClick={() => onOpen(plan)}>
              {plan.title}
              <small>
                {showDate(plan.due, { day: "numeric", month: "numeric" })}
              </small>
            </button>
          </li>
        ))}
        {all.length > 4 && <li>và {all.length - 4} việc khác</li>}
      </ul>
    </section>
  );
}
