import { useEffect } from "react";
import { useLocalStore } from "../../services/localStore";
import { appearanceStore, isDarkTime } from "./appearanceStore";

const CHECK_EVERY = 30_000;

/** Tự đổi nền theo giờ đã hẹn. Trả về hàm đổi nền bằng tay, khi đó lịch hẹn được tắt. */
export default function useThemeSchedule(
  theme: string | undefined,
  setTheme: (theme: string) => void,
) {
  const { schedule } = useLocalStore(appearanceStore);

  useEffect(() => {
    if (!schedule.on) return;
    const check = () => {
      const next = isDarkTime(schedule, new Date()) ? "dark" : "light";
      if (next !== theme) setTheme(next);
    };
    check();
    const timer = setInterval(check, CHECK_EVERY);
    return () => clearInterval(timer);
  }, [schedule, theme, setTheme]);

  return (next: string) => {
    if (schedule.on)
      appearanceStore.set((current) => ({
        ...current,
        schedule: { ...current.schedule, on: false },
      }));
    setTheme(next);
  };
}
