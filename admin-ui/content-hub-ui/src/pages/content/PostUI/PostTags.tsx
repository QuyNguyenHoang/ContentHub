import type { Tag } from "../../../api/content/post.api";
import Badge from "../../../components/admin/Badge";

export default function PostTags({ tags }: { tags?: Tag[] }) {
  if (!tags?.length) return null;
  return (
    <div className="ad-tags">
      {tags.map((tag) => (
        <Badge key={`${tag.id}-${tag.name}`}>#{tag.name}</Badge>
      ))}
    </div>
  );
}
