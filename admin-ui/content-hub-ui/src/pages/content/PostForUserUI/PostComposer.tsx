import { useState, type CSSProperties } from "react";
import { BsPencilSquare } from "react-icons/bs";
import { Link } from "react-router-dom";
import "./PostComposer.css";

export function PostComposer() {
  const [content, setContent] = useState("");
  const [loadForm, setLoadForm] = useState(false); // trạng thái form mở rộng
  const [count, setCount] = useState(0);
  const handlePost = () => {
    if (!content.trim()) return alert("Enter something first!");
    console.log("Post content:", content);
    setContent("");
    setLoadForm(false); // reset form
  };
  return (
    <div className="post-composer mb-3">
      <div className="d-flex gap-3">
        <span className="post-composer-icon" aria-hidden="true">
          <BsPencilSquare />
        </span>
        <textarea
          aria-label="What's on your mind?"
          maxLength={256}
          className="form-control"
          placeholder="What's on your mind?"
          rows={loadForm ? 4 : 1}
          value={content}
          onChange={(e) => {
            const value = e.target.value;
            setContent(value);
            setCount(value.length);
          }}
          onFocus={() => setLoadForm(true)}
          onBlur={(e) => {
            if (
              !(
                (e.relatedTarget &&
                  (e.relatedTarget as HTMLElement).tagName === "BUTTON") ||
                (e.relatedTarget &&
                  (e.relatedTarget as HTMLElement).id === "LinkNewPost")
              )
            ) {
              setLoadForm(false);
            }
          }}
        ></textarea>
      </div>

      {loadForm && (
        <div className="post-composer-foot">
          <div>
            <Link id="LinkNewPost" to="/new" className="post-composer-link">
              Open Full Editor
            </Link>
          </div>
          <div className="d-flex justify-content-end align-items-center">
            <span
              className="post-composer-ring"
              style={{ "--used": count / 256 } as CSSProperties}
              aria-hidden="true"
            />
            <small>
              {count} / 256<span> characters</span>
            </small>
            <button
              name="BUTTON"
              className="btn btn-primary rounded-pill px-4"
              onClick={handlePost}
            >
              Post
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
