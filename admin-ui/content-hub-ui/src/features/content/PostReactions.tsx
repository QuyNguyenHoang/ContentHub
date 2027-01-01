import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  BsEmojiAngry,
  BsEmojiFrown,
  BsEmojiLaughing,
  BsEmojiSurprise,
  BsHandThumbsDown,
  BsHandThumbsUp,
  BsHeart,
  BsHeartFill,
} from "react-icons/bs";
import { useSelector } from "react-redux";
import {
  reactionApi,
  type ReactionCounts,
  type ReactionResponse,
  type ReactionType,
} from "../../api/content/reaction.api";
import { explainError } from "../../services/explainError";
import useToast from "../../components/common/useToast";
import type { RootState } from "../../components/layouts/store/store";

const REACTIONS: { type: ReactionType; name: string; icon: ReactNode }[] = [
  { type: "Like", name: "Thích", icon: <BsHandThumbsUp /> },
  { type: "Love", name: "Yêu thích", icon: <BsHeart /> },
  { type: "Haha", name: "Haha", icon: <BsEmojiLaughing /> },
  { type: "Wow", name: "Ngạc nhiên", icon: <BsEmojiSurprise /> },
  { type: "Sad", name: "Buồn", icon: <BsEmojiFrown /> },
  { type: "Angry", name: "Giận", icon: <BsEmojiAngry /> },
  { type: "Dislike", name: "Không thích", icon: <BsHandThumbsDown /> },
];

type Mine = Pick<ReactionResponse, "id" | "type">;

/** Máy chủ chưa có chỗ hỏi "tôi đã thả gì", nên lựa chọn được nhớ trên máy này. */
const readMine = (key: string): Mine | null => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as Mine | null;
  } catch {
    return null;
  }
};

export default function PostReactions({ postId }: { postId: string }) {
  const userId = useSelector((state: RootState) => state.auth.user?.userId);
  const key = `reaction_${userId}_${postId}`;
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [counts, setCounts] = useState<ReactionCounts>({});
  const [mine, setMine] = useState<Mine | null>(() => readMine(key));
  const { notify, toast } = useToast();

  const loadCounts = useCallback(
    () =>
      reactionApi.countInPost(postId).then(
        ({ data }) => setCounts(data),
        () => undefined, // thiếu con số thì vẫn thả cảm xúc được
      ),
    [postId],
  );

  useEffect(() => {
    void loadCounts();
  }, [loadCounts]);

  const react = async (type: ReactionType) => {
    if (!userId || saving) return;
    setSaving(true);
    try {
      if (mine?.type === type) {
        await reactionApi.remove(mine.id, userId);
        localStorage.removeItem(key);
        setMine(null);
      } else {
        const { data } = await reactionApi.reactToPost(userId, postId, type);
        const next = { id: data.id, type };
        localStorage.setItem(key, JSON.stringify(next));
        setMine(next);
      }
      setOpen(false);
      await loadCounts();
    } catch (error) {
      notify(explainError(error, "Chưa lưu được cảm xúc"), "danger");
    } finally {
      setSaving(false);
    }
  };

  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const chosen = REACTIONS.find(({ type }) => type === mine?.type);

  return (
    <>
      <button
        type="button"
        className={chosen ? "is-reacted" : undefined}
        aria-label={
          chosen ? `Bạn đã chọn ${chosen.name}. Đổi cảm xúc` : "Thả cảm xúc"
        }
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {chosen?.type === "Love" ? (
          <BsHeartFill />
        ) : (
          (chosen?.icon ?? <BsHeart />)
        )}
        {total > 0 && <small>{total}</small>}
      </button>
      {open && (
        <div
          className="post-reactions"
          role="group"
          aria-label="Chọn cảm xúc"
          onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
        >
          {REACTIONS.map(({ type, name, icon }) => {
            const label = counts[type] ? `${name} (${counts[type]})` : name;
            return (
              <button
                key={type}
                type="button"
                className={mine?.type === type ? "is-reacted" : undefined}
                aria-label={label}
                aria-pressed={mine?.type === type}
                title={label}
                disabled={saving}
                onClick={() => void react(type)}
              >
                {icon}
              </button>
            );
          })}
        </div>
      )}
      {toast}
    </>
  );
}
