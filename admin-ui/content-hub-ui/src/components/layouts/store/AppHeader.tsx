import { Link } from "react-router-dom";
import { useColorModes } from "@coreui/react";
import {
  BsCheck2,
  BsCircleHalf,
  BsLayoutSidebar,
  BsMoonStars,
  BsPencilSquare,
  BsSun,
} from "react-icons/bs";
import { IconButton } from "../../admin/Button";
import useThemeSchedule from "../../../features/appearance/useThemeSchedule";
import { AppBreadcrumb } from "./index";
import { AppHeaderDropdown } from "./header";
import HeaderMenu from "./header/HeaderMenu";

interface Props {
  collapsed: boolean;
  onToggleSidebar: () => void;
}

const THEMES = [
  { value: "light", label: "Light", icon: <BsSun aria-hidden /> },
  { value: "dark", label: "Dark", icon: <BsMoonStars aria-hidden /> },
  {
    value: "auto",
    label: "Same as device",
    icon: <BsCircleHalf aria-hidden />,
  },
];

const AppHeader = ({ collapsed, onToggleSidebar }: Props) => {
  const { colorMode, setColorMode } = useColorModes(
    "coreui-free-react-admin-template-theme",
  );
  const changeTheme = useThemeSchedule(colorMode, setColorMode);
  const current =
    THEMES.find((theme) => theme.value === colorMode) ?? THEMES[0];

  return (
    <header className="ad-header">
      <IconButton
        label="Toggle sidebar"
        aria-expanded={!collapsed}
        onClick={onToggleSidebar}
      >
        <BsLayoutSidebar />
      </IconButton>

      <AppBreadcrumb />

      <Link to="/new" className="ad-icon-btn" title="Write a post">
        <BsPencilSquare aria-hidden />
        <span className="ad-sr">Write a post</span>
      </Link>

      <HeaderMenu
        label="Color theme"
        buttonClass="ad-icon-btn"
        button={current.icon}
      >
        {(close) =>
          THEMES.map(({ value, label, icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={current.value === value}
              onClick={() => {
                changeTheme(value);
                close();
              }}
            >
              {icon}
              {label}
              {current.value === value && <BsCheck2 aria-hidden />}
            </button>
          ))
        }
      </HeaderMenu>

      <AppHeaderDropdown />
    </header>
  );
};

export default AppHeader;
