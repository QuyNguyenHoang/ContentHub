import { BsBookmark, BsBookmarkFill } from "react-icons/bs";
import type { PostResponse } from "../../api/content/post.api";
import { useLocalStore } from "../../services/localStore";
import { postUrl } from "../content/postUrl";
import { savedStore, toggleSaved } from "./savedStore";

type SavablePost = Pick<
  PostResponse,
  "id" | "slug" | "name" | "authorName" | "coverImage"
>;

interface Props {
  post: SavablePost;
  className?: string;
  onResult: (message: string, color?: "success" | "danger") => void;
}

export default function SaveButton({ post, className, onResult }: Props) {
  const saved = useLocalStore(savedStore).items.some(
    ({ id }) => id === post.id,
  );

  const toggle = () => {
    const done = savedStore.set((current) =>
      toggleSaved(current, {
        id: post.id,
        kind: "post",
        title: post.name,
        url: postUrl(post),
        author: post.authorName,
        cover: post.coverImage,
      }),
    );
    if (!done) onResult("Trình duyệt không cho lưu thêm", "danger");
    else onResult(saved ? "Đã bỏ lưu" : "Đã lưu trên trình duyệt này");
  };

  return (
    <button
      type="button"
      className={className ?? "ad-icon-btn"}
      aria-pressed={saved}
      aria-label={saved ? "Bỏ lưu bài" : "Lưu bài để đọc sau"}
      title={saved ? "Bỏ lưu" : "Lưu để đọc sau"}
      onClick={toggle}
    >
      {saved ? <BsBookmarkFill aria-hidden /> : <BsBookmark aria-hidden />}
    </button>
  );
}
