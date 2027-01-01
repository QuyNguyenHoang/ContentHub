import { postApi, type PostResponse } from "../../api/content/post.api";

export const POST_STATUS = {
  DRAFT: "Draft",
  PENDING: "Pending",
  REJECTED: "Rejected",
  PUBLISHED: "Published",
} as const;

export type PostStatus = (typeof POST_STATUS)[keyof typeof POST_STATUS];

export const POST_STATUS_OPTIONS = Object.values(POST_STATUS);

/** Bằng giới hạn của máy chủ. */
export const NOTE_MAX = 500;

/** Điều sẽ xảy ra với bài khi chuyển sang từng trạng thái. */
export const POST_STATUS_EFFECT: Record<PostStatus, string> = {
  Draft: "Hidden from readers. Goes back to the author to edit.",
  Pending: "Hidden from readers. Joins the list waiting for review.",
  Rejected: "Hidden from readers. The author gets an email with your reason.",
  Published: "Visible to every reader. The author gets an email.",
};

export type StatusTarget = Pick<PostResponse, "id" | "name"> & {
  status: string | null;
};

/** Duyệt nhanh chỉ dành cho bài đang chờ. Bài khác thì dùng cửa sổ đổi trạng thái. */
export const canReview = (status: string | null) =>
  status === POST_STATUS.PENDING;

export const setPostStatus = (
  post: StatusTarget,
  next: PostStatus,
  note: string,
) => {
  if (canReview(post.status) && next === POST_STATUS.REJECTED)
    return postApi.rejectPost(post.id, note);
  if (canReview(post.status) && next === POST_STATUS.PUBLISHED && !note)
    return postApi.approvePost(post.id);
  return postApi.changeStatus(post.id, {
    status: next,
    currentStatus: post.status,
    note: note || undefined,
  });
};
