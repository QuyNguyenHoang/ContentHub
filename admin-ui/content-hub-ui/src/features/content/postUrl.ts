import { postApi, type PostResponse } from "../../api/content/post.api";

const ID_AT_END =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAGE_SIZE = 50;

/** Trang đọc bài lấy mã ở cuối địa chỉ, nên liên kết nào cũng phải có cả tên lẫn mã. */
export const postUrl = ({ slug, id }: Pick<PostResponse, "slug" | "id">) =>
  `/posts/${slug}-${id}`;

export const readPostId = (param: string | undefined) =>
  param?.match(ID_AT_END)?.[0] ?? null;

/** Tìm bài khi địa chỉ chỉ có tên. Máy chủ chưa tìm được theo tên nên phải xem lần lượt. */
export const findPostBySlug = async (slug: string) => {
  const match = (posts: PostResponse[]) =>
    posts.find((post) => post.slug === slug);

  const popular = match((await postApi.getPostByViewCount()).data);
  if (popular) return popular;

  for (let page = 1; ; page++) {
    const { data } = await postApi.getPost("", "", page, PAGE_SIZE, false);
    const found = match(data.results);
    if (found) return found;
    if (page >= data.pageCount) return null;
  }
};
