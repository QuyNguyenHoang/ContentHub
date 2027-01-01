import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  BsBoxArrowRight,
  BsChevronDown,
  BsFolder2,
  BsHouse,
  BsPersonBadge,
  BsPersonGear,
} from "react-icons/bs";
import type { RootState } from "../store";
import Avatar from "../../../admin/Avatar";
import HeaderMenu from "./HeaderMenu";

const AppHeaderDropdown = () => {
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);
  const name = user?.firstName || user?.userName || "Admin";

  //logout
  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    localStorage.removeItem("refresh_token");

    // Trang đăng nhập tự chuyển người đã đăng nhập đi nơi khác, nên phải báo là vừa thoát
    navigate("/login", { replace: true, state: { exited: true } });
  };

  return (
    <HeaderMenu
      label="Account"
      buttonClass="ad-user-btn"
      button={
        <>
          <Avatar name={name} />
          <span>{name}</span>
          <BsChevronDown aria-hidden />
        </>
      }
    >
      {(close) => (
        <>
          <div className="ad-user-info">
            <strong>{name}</strong>
            {user?.email && <span>{user.email}</span>}
          </div>
          <hr />
          <Link to="/" onClick={close}>
            <BsHouse aria-hidden /> View site
          </Link>
          <Link to="/profile" onClick={close}>
            <BsPersonGear aria-hidden /> My account
          </Link>
          <Link to="/portfolio" onClick={close}>
            <BsPersonBadge aria-hidden /> My portfolio
          </Link>
          <Link to="/document" onClick={close}>
            <BsFolder2 aria-hidden /> My documents
          </Link>
          <hr />
          <button type="button" onClick={handleLogout}>
            <BsBoxArrowRight aria-hidden /> Exit
          </button>
        </>
      )}
    </HeaderMenu>
  );
};

export default AppHeaderDropdown;
