import useToast from "../../components/common/useToast";
import { useLocalStore } from "../../services/localStore";
import { planStore, type Plan } from "./planStore";

/** Kế hoạch của người đang đăng nhập, kèm báo lỗi và hoàn tác. */
export default function usePlans() {
  const plans = useLocalStore(planStore);
  const { notify, toast } = useToast();

  const store = (next: (plans: Plan[]) => Plan[]) => {
    const done = planStore.set(next);
    if (!done) notify("Trình duyệt không cho lưu thêm", "danger");
    return done;
  };

  const save = (plan: Plan) =>
    store((current) =>
      current.some(({ id }) => id === plan.id)
        ? current.map((item) => (item.id === plan.id ? plan : item))
        : [...current, plan],
    );

  const remove = (plan: Plan) => {
    const before = plans;
    if (store((current) => current.filter(({ id }) => id !== plan.id)))
      notify(`Đã xóa "${plan.title}"`, "success", {
        label: "Hoàn tác",
        run: () => store(() => before),
      });
  };

  return { plans, store, save, remove, notify, toast };
}
