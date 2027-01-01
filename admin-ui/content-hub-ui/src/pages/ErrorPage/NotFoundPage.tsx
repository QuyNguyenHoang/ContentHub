import { Link } from "react-router-dom";
import { BsCompass } from "react-icons/bs";
import Button from "../../components/admin/Button";

export default function NotFoundPage() {
  return (
    <main
      className="ad-shell"
      style={{ display: "grid", placeItems: "center", padding: "1.25rem" }}
    >
      <div className="ad-state">
        <BsCompass aria-hidden style={{ color: "var(--ad-accent)" }} />
        <h1 style={{ fontSize: "1.75rem", fontWeight: 700 }}>Page not found</h1>
        <p>
          This address does not exist, or you need to sign in with an account
          that can open it.
        </p>
        <div className="ad-actions">
          <Button onClick={() => window.history.back()}>Go back</Button>
          <Link to="/" className="ad-btn is-primary">
            Go to home page
          </Link>
        </div>
      </div>
    </main>
  );
}
