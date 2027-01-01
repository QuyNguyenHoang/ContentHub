import { useState, type ReactNode } from "react";
import {
  BsArrowLeftRight,
  BsCheckLg,
  BsClockHistory,
  BsEye,
  BsSlashCircle,
} from "react-icons/bs";
import type { PostResponse } from "../../../api/content/post.api";
import { IconButton } from "../../../components/admin/Button";
import DataTable from "../../../components/admin/DataTable";
import { canReview } from "../../../features/content/postStatus";
import PostApprovalHistory from "./PostApprovalHistory";
import { postColumns, reachColumn, statusColumn } from "./postColumns";

interface Props {
  post: PostResponse[];
  loading: boolean;
  error: { text: string; onRetry: () => void } | null;
  empty: ReactNode;
  handleToggleSelectPost: (id: string) => void;
  handleToggleSelectAllPost: () => void;
  handleApprove: (postId: string) => void;
  handleReject: (post: PostResponse) => void;
  handleChangeStatus: (post: PostResponse) => void;
  selectPostIds: string[];
  setShowPostDetail: (id: string | null) => void;
}

export default function PostTable({
  post = [],
  loading,
  error,
  empty,
  handleToggleSelectAllPost,
  handleToggleSelectPost,
  handleApprove,
  handleReject,
  handleChangeStatus,
  selectPostIds,
  setShowPostDetail,
}: Props) {
  //open post approval history
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  return (
    <>
      <DataTable
        label="Posts"
        rows={post}
        rowKey={(p) => p.id}
        loading={loading}
        error={error}
        empty={empty}
        selection={{
          ids: selectPostIds,
          onToggle: handleToggleSelectPost,
          onToggleAll: handleToggleSelectAllPost,
          nameOf: (p) => p.name,
        }}
        onRowDoubleClick={(p) => setShowPostDetail(p.id)}
        columns={[
          ...postColumns((p) => (
            <button
              type="button"
              className="ad-link"
              onClick={() => setShowPostDetail(p.id)}
            >
              {p.name}
            </button>
          )),
          reachColumn,
          statusColumn,
          {
            key: "actions",
            header: "Actions",
            className: "is-end is-nowrap",
            cell: (p) => (
              <div
                className="ad-row-actions"
                onDoubleClick={(event) => event.stopPropagation()}
              >
                <IconButton
                  label="View post"
                  onClick={() => setShowPostDetail(p.id)}
                >
                  <BsEye />
                </IconButton>
                <IconButton
                  label="Change status"
                  onClick={() => handleChangeStatus(p)}
                >
                  <BsArrowLeftRight />
                </IconButton>
                {canReview(p.status) ? (
                  <>
                    <IconButton
                      label="Approve this post"
                      tone="success"
                      onClick={() => handleApprove(p.id)}
                    >
                      <BsCheckLg />
                    </IconButton>
                    <IconButton
                      label="Reject this post"
                      tone="danger"
                      onClick={() => handleReject(p)}
                    >
                      <BsSlashCircle />
                    </IconButton>
                  </>
                ) : (
                  <IconButton
                    label="Approval history"
                    onClick={() => setSelectedPostId(p.id)}
                  >
                    <BsClockHistory />
                  </IconButton>
                )}
              </div>
            ),
          },
        ]}
      />
      <PostApprovalHistory
        selectedPostId={selectedPostId}
        setSelectedPostId={setSelectedPostId}
      />
    </>
  );
}
