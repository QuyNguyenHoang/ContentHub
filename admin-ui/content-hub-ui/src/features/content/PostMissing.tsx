import { BsFileEarmarkX } from "react-icons/bs";
import { Link } from "react-router-dom";
import "./PostDetailComponent.css";

interface Props {
  /** true: máy chủ lỗi, nên cho thử lại. false: không có bài này. */
  failed: boolean;
  onRetry: () => void;
}

export default function PostMissing({ failed, onRetry }: Props) {
  return (
    <div className="post-missing" role="alert">
      <BsFileEarmarkX aria-hidden="true" />
      <h1>{failed ? "Could not open this post" : "Post not found"}</h1>
      <p>
        {failed
          ? "Check your connection, then try again."
          : "It may have been deleted, or it is not published yet."}
      </p>
      <div>
        {failed && (
          <button type="button" className="btn btn-light" onClick={onRetry}>
            Try again
          </button>
        )}
        <Link to="/posts" className="btn btn-primary">
          Browse posts
        </Link>
      </div>
    </div>
  );
}
