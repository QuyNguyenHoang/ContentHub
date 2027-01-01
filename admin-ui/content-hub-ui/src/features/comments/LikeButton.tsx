import { useEffect, useRef, useState } from "react";
import { BsHandThumbsUp, BsHandThumbsUpFill } from "react-icons/bs";
import { reactionApi } from "../../api/content/reaction.api";
import { explainError } from "../../services/explainError";
import { useLocalStore } from "../../services/localStore";
import { likesStore } from "./commentTree";

interface Props {
  commentId: string;
  userId?: string;
  onError: (message: string) => void;
}

export default function LikeButton({ commentId, userId, onError }: Props) {
  const likeId = useLocalStore(likesStore)[commentId];
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  // Mỗi bình luận là một lần hỏi máy chủ nên chỉ hỏi khi đã cuộn tới
  useEffect(() => {
    if (!button.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      reactionApi.countInComment(commentId).then(
        ({ data }) => setCount(data.Like ?? 0),
        (error) => console.error("Load likes failed:", error),
      );
    });
    observer.observe(button.current);
    return () => observer.disconnect();
  }, [commentId]);

  const toggle = async () => {
    if (!userId || busy) return;
    setBusy(true);
    try {
      if (likeId) {
        await reactionApi.remove(likeId, userId);
        likesStore.set((likes) => {
          const next = { ...likes };
          delete next[commentId];
          return next;
        });
      } else {
        const { data } = await reactionApi.likeComment(userId, commentId);
        likesStore.set((likes) => ({ ...likes, [commentId]: data.id }));
      }
      // Hỏi lại số thật, vì có thể mình đã thích từ máy khác
      const { data } = await reactionApi.countInComment(commentId);
      setCount(data.Like ?? 0);
    } catch (error) {
      onError(explainError(error, "Chưa gửi được lượt thích"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      ref={button}
      type="button"
      className={`comment-action btn ${likeId ? "comment-liked" : ""}`}
      aria-pressed={Boolean(likeId)}
      aria-busy={busy}
      onClick={() => void toggle()}
    >
      {likeId ? (
        <BsHandThumbsUpFill aria-hidden />
      ) : (
        <BsHandThumbsUp aria-hidden />
      )}
      Thích{count > 0 && ` (${count})`}
    </button>
  );
}
