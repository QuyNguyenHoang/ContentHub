import { Link } from "react-router-dom";
import { BsShieldLock } from "react-icons/bs";

export default function ForbiddenPage() {
  return (
    <main
      className="ad-shell"
      style={{ display: "grid", placeItems: "center", padding: "1.25rem" }}
    >
      <div className="ad-state">
        <BsShieldLock aria-hidden style={{ color: "var(--ad-accent)" }} />
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>
          You cannot open this page
        </h1>
        <p>
          Only administrators can use this area. Ask an administrator if you
          need access.
        </p>
        <Link to="/" className="ad-btn is-primary">
          Go to home page
        </Link>
      </div>
    </main>
  );
}
