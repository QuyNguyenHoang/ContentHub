import { Link } from "react-router-dom";
import { BsChat, BsEye, BsFileEarmarkText } from "react-icons/bs";
import Avatar from "../../components/admin/Avatar";
import { postUrl } from "../content/postUrl";
import SaveButton from "../saved/SaveButton";
import { showDay, splitMatches, type PostItem } from "./postFilters";

function Highlight({ text, query }: { text: string; query: string }) {
  return splitMatches(text, query).map((part, index) =>
    part.hit ? <mark key={index}>{part.text}</mark> : part.text,
  );
}

interface Props {
  item: PostItem;
  query: string;
  onTag: (tag: string) => void;
  onSaved: (message: string, color?: "success" | "danger") => void;
}

export default function PostCard({ item, query, onTag, onSaved }: Props) {
  const { post, cover, excerpt, minutes, category, tags, day } = item;
  const url = postUrl(post);
  const author = post.authorName || "Ẩn danh";

  return (
    <article className="pl-card ad-card">
      <Link to={url} className="pl-cover" tabIndex={-1} aria-hidden>
        {cover ? (
          <img src={cover} alt="" loading="lazy" decoding="async" />
        ) : (
          <BsFileEarmarkText />
        )}
      </Link>
      <div className="pl-body">
        <p className="pl-author">
          <Avatar name={author} src={post.authorAvatar} />
          <strong>{author}</strong>
          <time dateTime={post.dateCreated}>{showDay(day)}</time>
        </p>
        <h2>
          <Link to={url}>
            <Highlight text={post.name} query={query} />
          </Link>
        </h2>
        {excerpt && (
          <p className="pl-excerpt">
            <Highlight text={excerpt} query={query} />
          </p>
        )}
        {tags.length > 0 && (
          <div className="pl-tags">
            {tags.map((tag) => (
              <button key={tag} type="button" onClick={() => onTag(tag)}>
                #{tag}
              </button>
            ))}
          </div>
        )}
        <div className="pl-foot">
          {category && <span>{category}</span>}
          <span>{minutes} phút đọc</span>
          <span>
            <BsEye aria-hidden /> {post.viewCount.toLocaleString("vi-VN")}
            <span className="ad-sr">lượt xem</span>
          </span>
          <Link to={`${url}#comments`}>
            <BsChat aria-hidden /> {post.commentCount}
            <span className="ad-sr">bình luận</span>
          </Link>
          <SaveButton post={post} onResult={onSaved} />
        </div>
      </div>
    </article>
  );
}
