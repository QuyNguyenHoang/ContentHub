import { BsCircleHalf, BsMoonStars, BsSun } from "react-icons/bs";

export const THEMES = [
  { value: "light", label: "Nền sáng", icon: <BsSun aria-hidden /> },
  { value: "dark", label: "Nền tối", icon: <BsMoonStars aria-hidden /> },
  { value: "auto", label: "Theo thiết bị", icon: <BsCircleHalf aria-hidden /> },
];

export interface ThemeControl {
  theme: string;
  onTheme: (theme: string) => void;
}
