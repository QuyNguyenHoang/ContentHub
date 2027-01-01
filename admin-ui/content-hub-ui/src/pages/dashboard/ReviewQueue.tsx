import { useCallback, useState } from "react";
import { BsCheckLg, BsSlashCircle } from "react-icons/bs";
import { Link } from "react-router-dom";
import { postApi, type PostResponse } from "../../api/content/post.api";
import { IconButton } from "../../components/admin/Button";
import Cover from "../../components/admin/Cover";
import { formatDate } from "../../components/admin/format";
import NotFound from "../../components/common/NotFound";
import { readError } from "../../components/common/readError";
import useLoad, { type Loaded } from "../../components/common/useLoad";
import useToast from "../../components/common/useToast";
import { POST_STATUS } from "../../features/content/postStatus";
import PostDetail from "../content/PostUI/PostDetail";
import StatusDialog, {
  type StatusRequest,
} from "../content/PostUI/StatusDialog";
import Panel from "./Panel";

interface Props {
  posts: Loaded<PostResponse[]>;
  /** Gọi sau khi duyệt hoặc từ chối để các con số khác cập nhật theo. */
  onReviewed: () => void;
}

export default function ReviewQueue({ posts, onReviewed }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusRequest, setStatusRequest] = useState<StatusRequest | null>(
    null,
  );
  const { notify, toast } = useToast();
  const detail = useLoad(
    useCallback(
      async () => (openId ? (await postApi.getById(openId)).data : null),
      [openId],
    ),
  );

  const approve = async (id: string) => {
    setBusyId(id);
    try {
      await postApi.approvePost(id);
      setOpenId(null);
      notify("Post approved");
      onReviewed();
    } catch (error) {
      notify(readError(error, "Could not approve this post"), "danger");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <Panel
        title="Waiting for review"
        description="The newest posts sent in by authors."
        source={posts}
        errorText="Could not load posts to review"
        link={
          <Link className="ad-more" to="/admin/posts?status=Pending">
            See all
          </Link>
        }
      >
        {(items) =>
          items.length === 0 ? (
            <NotFound
              text="Nothing to review"
              hint="Posts show up here when authors send them in."
            />
          ) : (
            <ul className="ad-ranked">
              {items.map((post) => (
                <li key={post.id}>
                  <Cover src={post.coverImage} size="sm" />
                  <div>
                    <button
                      type="button"
                      className="ad-link"
                      onClick={() => setOpenId(post.id)}
                    >
                      {post.name}
                    </button>
                    <small>
                      {post.authorName || "Unknown"} ·{" "}
                      {formatDate(post.dateCreated)}
                    </small>
                  </div>
                  <span className="ad-row-actions">
                    <IconButton
                      label={`Approve ${post.name}`}
                      tone="success"
                      disabled={busyId !== null}
                      onClick={() => void approve(post.id)}
                    >
                      <BsCheckLg />
                    </IconButton>
                    <IconButton
                      label={`Reject ${post.name}`}
                      tone="danger"
                      disabled={busyId !== null}
                      onClick={() =>
                        setStatusRequest({
                          posts: [post],
                          next: POST_STATUS.REJECTED,
                        })
                      }
                    >
                      <BsSlashCircle />
                    </IconButton>
                  </span>
                </li>
              ))}
            </ul>
          )
        }
      </Panel>
      <PostDetail
        loading={detail.state === "loading" || busyId !== null}
        onRetry={() => void detail.reload()}
        postDetail={detail.data}
        showPostDetail={openId}
        setShowPostDetail={setOpenId}
        handleApprove={(id) => void approve(id)}
        handleReject={(post) =>
          setStatusRequest({ posts: [post], next: POST_STATUS.REJECTED })
        }
        handleChangeStatus={(post) => setStatusRequest({ posts: [post] })}
      />
      {statusRequest && (
        <StatusDialog
          {...statusRequest}
          onClose={(stale) => {
            setStatusRequest(null);
            if (stale) onReviewed();
          }}
          onChanged={(text) => {
            setStatusRequest(null);
            setOpenId(null);
            notify(text);
            onReviewed();
          }}
        />
      )}
      {toast}
    </>
  );
}
