import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { findPostBySlug, postUrl } from "./postUrl";
import PostMissing from "./PostMissing";

/** Địa chỉ chỉ có tên bài: tìm ra bài rồi chuyển sang địa chỉ đầy đủ. */
export default function PostBySlug({ slug }: { slug: string }) {
  const navigate = useNavigate();
  const [result, setResult] = useState<"missing" | "error" | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    findPostBySlug(slug).then(
      (post) => {
        if (!active) return;
        if (post)
          navigate(postUrl(post) + window.location.hash, { replace: true });
        else setResult("missing");
      },
      () => active && setResult("error"),
    );
    return () => {
      active = false;
    };
  }, [slug, navigate, attempt]);

  if (!result)
    return (
      <div className="d-flex justify-content-center py-5" role="status">
        <span className="spinner-border text-primary" />
        <span className="visually-hidden">Loading post</span>
      </div>
    );
  return (
    <PostMissing
      failed={result === "error"}
      onRetry={() => {
        setResult(null);
        setAttempt((current) => current + 1);
      }}
    />
  );
}
