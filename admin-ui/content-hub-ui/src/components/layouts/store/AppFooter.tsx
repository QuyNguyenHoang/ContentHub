import { memo } from "react";

const AppFooter = () => (
  <footer className="ad-footer">
    &copy; {new Date().getFullYear()} ContentHub
  </footer>
);

export default memo(AppFooter);
