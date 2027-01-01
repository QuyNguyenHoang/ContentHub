import type {
  PostDetailResponse,
  PostResponse,
} from "../../api/content/post.api";

const MAX_RELATED = 4;
const NO_CATEGORY = "No Category";

/** Chung thẻ tính 2 điểm, chung danh mục tính 1. Không chung gì thì không phải bài liên quan. */
export const rankRelated = (
  current: Pick<PostDetailResponse, "id" | "listTag" | "categoryName">,
  posts: PostResponse[],
) => {
  const tags = new Set((current.listTag ?? []).map(({ name }) => name));
  const category =
    current.categoryName === NO_CATEGORY ? null : current.categoryName;
  return posts
    .filter(({ id }) => id !== current.id)
    .map((post) => ({
      post,
      score:
        (post.listTag ?? []).filter(({ name }) => tags.has(name)).length * 2 +
        (category && post.categoryName === category ? 1 : 0),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.post.viewCount - a.post.viewCount)
    .slice(0, MAX_RELATED)
    .map(({ post }) => post);
};
