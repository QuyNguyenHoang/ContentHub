import * as signalR from "@microsoft/signalr";
import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import PostComment from "../../pages/content/PostForUserUI/PostComment";
import {
  commentApi,
  type CommentResponse,
} from "../../api/content/comment.api";
import { BsCheck2, BsSortDown } from "react-icons/bs";
import { useSelector } from "react-redux";
import type { RootState } from "../../components/layouts/store/store";
import "./CommentComponent.css";

const filters = [
  { value: "all", label: "All comments" },
  { value: "relevant", label: "Top comments" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
];

export default function Comment() {
  const { user } = useSelector((state: RootState) => state.auth);
  const authId = user?.userId;
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [filterBox, setFilter] = useState("all");
  const [hasMore, setHasMore] = useState(true);
  const [content, setContent] = useState("");
  const [comments, setComments] = useState<CommentResponse[]>([]);
  const [connection, setConnection] = useState<signalR.HubConnection | null>(
    null,
  );
  const [totalComments, setTotalComments] = useState(0);
  const commentBoxRef = useRef<HTMLDivElement>(null);

  const [commentBox, setCommentBox] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  //paged
  const pageSize = 2;
  const { slug } = useParams();
  const postId = slug ? slug.slice(-36) : null;

  //Delete
  const handleDelete = async (id: string) => {
    try {
      await commentApi.deleteComment(id);
    } catch (error) {
      console.error(error);
    }
  };

  const mergeComments = (
    prev: CommentResponse[],
    newComments: CommentResponse[],
  ): CommentResponse[] => {
    // hàm insert vào tree
    const insertReply = (
      list: CommentResponse[],
      comment: CommentResponse,
    ): CommentResponse[] => {
      if (!comment.parentId) {
        return [comment, ...list];
      }

      return list.map((item) => {
        if (item.id === comment.parentId) {
          return {
            ...item,
            children: [...(item.children || []), comment],
          };
        }

        if (item.children && item.children.length > 0) {
          return {
            ...item,
            children: insertReply(item.children, comment),
          };
        }

        return item;
      });
    };

    let result = [...prev];

    newComments.forEach((comment) => {
      const exists = (list: CommentResponse[]): boolean => {
        return list.some((item) => {
          if (item.id === comment.id) return true;
          if (item.children) return exists(item.children);
          return false;
        });
      };

      if (!exists(result)) {
        result = insertReply(result, comment);
      }
    });

    return result;
  };

  //click outside commentbox
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        commentBoxRef.current &&
        !commentBoxRef.current.contains(event.target as Node)
      ) {
        setCommentBox(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleConnect = async () => {
    if (!postId) return;

    try {
      // tránh tạo nhiều connection
      if (connection) return;

      const HUB_URL = import.meta.env.VITE_API_URL + "/hubs/comments";

      const conn = new signalR.HubConnectionBuilder()
        .withUrl(HUB_URL)
        .withAutomaticReconnect([0, 2000, 5000, 10000])
        .build();

      // listen trước khi start
      conn.on("ReceiveComment", (comment) => {
        setComments((prev) => mergeComments(prev, [comment]));
      });

      conn.onreconnecting(() => {
        console.log("Reconnecting...");
      });

      conn.onreconnected(async () => {
        console.log("Reconnected");
        await conn.invoke("JoinPost", postId);
      });

      conn.onclose(() => {
        console.log("Connection closed");
      });

      await conn.start();
      console.log("connected");

      await conn.invoke("JoinPost", postId);

      setConnection(conn);
    } catch (error) {
      console.log("Connect fail:", error);
    }
  };
  useEffect(() => {
    handleConnect();
  }, [postId]);

  useEffect(() => {
    return () => {
      if (connection) {
        connection.stop();
      }
    };
  }, [connection]);

  const handleReply = async (
    parentId: string,
    content: string,
    depth: number,
  ) => {
    if (!content || !authId || !postId || !parentId) return;

    try {
      await commentApi.createReply({
        content,
        authId,
        postId,
        depth,
        parentId,
      });
      setTotalComments((prev) => prev + 1);
    } catch (err) {
      console.log(err);
    }
  };
  const handleSend = async () => {
    if (!content || !authId || !postId) return;
    try {
      await commentApi.createComment({ content, authId, postId });
      console.log(content);
      setContent("");
      setTotalComments((prev) => prev + 1);
    } catch (error) {
      console.log("Sending error", error);
    }
  };

  // fetch data
  useEffect(() => {
    if (!postId) return;
    getComment();
  }, [pageNumber, postId, filterBox]);
  //get Api Comment
  const getComment = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      if (!postId) return;
      const res = await commentApi.getCommentPaged({
        postId,
        filter: filterBox,
        pageNumber,
        pageSize,
      });
      const commentData = res.data.results || [];
      const total = res.data.rowCount;
      setTotalComments(total);

      setComments((prev) => {
        const merged = mergeComments(prev, commentData);

        if (merged.length >= total) {
          setHasMore(false);
        }

        return merged;
      });
    } catch (erorr) {
      console.log("Server error", erorr);
    } finally {
      setLoading(false);
    }
  }, [pageNumber, loading, hasMore, postId, filterBox, pageSize]);
  // reset data
  useEffect(() => {
    setComments([]);
    setPageNumber(1);
    setHasMore(true);
  }, [filterBox, postId]);

  return (
    <div className="comments">
      {/* filter   */}
      <div className="d-flex justify-content-between align-items-center gap-3 mb-4">
        <h2>Comments ({totalComments})</h2>
        <div className="dropdown">
          <button
            className="comments-sort btn"
            type="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            <BsSortDown aria-hidden="true" />
            {filters.find((filter) => filter.value === filterBox)?.label}
          </button>

          <ul className="dropdown-menu dropdown-menu-end shadow-sm p-1">
            {filters.map((filter) => (
              <li key={filter.value}>
                <button
                  type="button"
                  className={`dropdown-item d-flex justify-content-between align-items-center gap-3 rounded-2 ${
                    filterBox === filter.value ? "active" : ""
                  }`}
                  onClick={() => setFilter(filter.value)}
                >
                  {filter.label}
                  {filterBox === filter.value && (
                    <BsCheck2 aria-hidden="true" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Input comment */}
      {!commentBox && (
        <button
          type="button"
          className="comments-open"
          onClick={() => setCommentBox(true)}
        >
          Write a comment...
        </button>
      )}
      {commentBox && (
        <div className="comments-form" ref={commentBoxRef}>
          <textarea
            className="form-control"
            aria-label="Enter your comment"
            placeholder="Enter your comment"
            rows={4}
            autoFocus
            value={content}
            onChange={(e) => setContent(e.target.value)}
          ></textarea>
          <div className="d-flex justify-content-end mt-3 gap-2">
            <button
              type="button"
              className="btn btn-light"
              onClick={() => {
                setContent("");
                setCommentBox(false);
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSend}
            >
              Submit
            </button>
          </div>
        </div>
      )}

      {/* List comment */}
      <PostComment
        comments={comments}
        onSend={handleSend}
        onReply={handleReply}
        onDelete={(id) => handleDelete(id)}
      />

      {/* No more */}
      {hasMore && !loading && (
        <div className="text-center mt-4">
          <button
            type="button"
            disabled={loading}
            className="btn btn-light"
            onClick={() => setPageNumber((prev) => prev + 1)}
          >
            Load more comments
          </button>
        </div>
      )}

      {loading && (
        <div
          className="d-flex mt-4 justify-content-center align-items-center gap-2"
          role="status"
        >
          <div className="spinner-border spinner-border-sm text-primary"></div>
          <span>Loading comments...</span>
        </div>
      )}

      {!hasMore && comments.length > 0 && (
        <p className="comments-end">No more comments</p>
      )}

      {/* Load more trigger (infinite scroll) */}
      <div ref={loadMoreRef}></div>
    </div>
  );
}
