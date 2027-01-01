import axiosClient from "../../config/axiosClient";

export type ReactionType =
  | "Like"
  | "Love"
  | "Haha"
  | "Wow"
  | "Sad"
  | "Angry"
  | "Dislike";

export type ReactionCounts = Partial<Record<ReactionType, number>>;

export interface ReactionResponse {
  id: string;
  type: ReactionType;
}

export const reactionApi = {
  countInPost: (id: string) =>
    axiosClient.get<ReactionCounts>("/api/reactions/count_reaction_post", {
      params: { id },
    }),

  /** Mỗi người có một cảm xúc cho mỗi bài: gửi lại thì máy chủ đổi loại cũ. */
  reactToPost: (userId: string, postId: string, type: ReactionType) =>
    axiosClient.post<ReactionResponse>("/api/reactions", {
      userId,
      targetId: postId,
      targetType: "Post",
      type,
    }),

  countInComment: (id: string) =>
    axiosClient.get<ReactionCounts>("/api/reactions/count_reaction_comment", {
      params: { id },
    }),

  likeComment: (userId: string, commentId: string) =>
    axiosClient.post<ReactionResponse>("/api/reactions", {
      userId,
      targetId: commentId,
      targetType: "Comment",
      type: "Like",
    }),

  remove: (id: string, userId: string) =>
    axiosClient.delete(`/api/reactions/${id}`, { params: { userId } }),
};
