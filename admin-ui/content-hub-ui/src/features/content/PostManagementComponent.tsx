import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  BsArrowLeftRight,
  BsPlusLg,
  BsRecycle,
  BsTrash3,
} from "react-icons/bs";
import {
  postApi,
  type PostDetailResponse,
  type PostResponse,
} from "./../../api/content/post.api";
import Button from "../../components/admin/Button";
import { plural } from "../../components/admin/format";
import PageHeader from "../../components/admin/PageHeader";
import useConfirm from "../../components/admin/useConfirm";
import NotFound from "../../components/common/NotFound";
import Paging from "../../components/common/PagingComponent";
import SearchBox from "../../components/common/SearchBox";
import Toast from "../../components/common/Toast";
import useLoad from "../../components/common/useLoad";
import { readError } from "../../components/common/readError";
import DeletedPost from "../../pages/content/PostUI/DeletedPost";
import PostDetail from "../../pages/content/PostUI/PostDetail";
import PostTable from "../../pages/content/PostUI/PostTable";
import StatusDialog, {
  type StatusRequest,
} from "../../pages/content/PostUI/StatusDialog";
import StatusTabs from "../../pages/content/PostUI/StatusTabs";
import { loadStatusCounts } from "../dashboard/dashboardData";
import { POST_STATUS, POST_STATUS_OPTIONS } from "./postStatus";
import SoonShelf from "../../components/ui/SoonShelf";

export default function PostManagement() {
  const navigate = useNavigate();
  // Bộ lọc nằm trên địa chỉ (?status=Pending) để tải lại trang không mất,
  // dashboard cũng mở sẵn bộ lọc hoặc thùng rác (?bin=open) bằng cách này
  const [params, setParams] = useSearchParams();
  const [post, setPost] = useState<PostResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const { confirm, dialog: confirmDialog } = useConfirm();
  const [keyword, setKeyword] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const pageSize = 10;
  const filter =
    POST_STATUS_OPTIONS.find((option) => option === params.get("status")) ?? "";
  const counts = useLoad(loadStatusCounts);
  const [statusRequest, setStatusRequest] = useState<StatusRequest | null>(
    null,
  );
  //state modal detail post
  const [showPostDetail, setShowPostDetail] = useState<string | null>(null);
  const [postDetail, setPostDetail] = useState<PostDetailResponse | null>(null);
  //state modal deleted post
  const [showDeletedPost, setShowDeletedPost] = useState(
    params.get("bin") === "open",
  );
  //Toast
  const [alertColor, setAlertColor] = useState<"success" | "danger">("success");
  const [message, setMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const showAlert = (message: string, color: "success" | "danger") => {
    setMessage(message);
    setAlertColor(color);
    setShowToast(true);
  };
  //Load post detail
  const loadPostById = async () => {
    try {
      setLoading(true);
      if (showPostDetail) {
        const res = await postApi.getById(showPostDetail);
        setPostDetail(res.data);
      }
    } catch (error) {
      console.log(error, "load post detail failed!!!");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (showPostDetail) {
      document.body.style.overflow = "hidden";
      loadPostById();
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [showPostDetail]);
  //filter
  const handleFilterChange = (value: string) => {
    setParams(value ? { status: value } : {}, { replace: true });
    setPageNumber(1);
  };
  // Bài vừa đổi có thể không còn thuộc bộ lọc đang xem nên tải lại cả danh sách lẫn số đếm
  const refresh = async () => {
    await Promise.all([loadPosts(), counts.reload()]);
  };
  // Approve
  const handleApprove = async (postId: string) => {
    try {
      setLoading(true);
      await postApi.approvePost(postId);
      setShowPostDetail(null);
      showAlert("Post approved", "success");
      await refresh();
    } catch (error) {
      console.error("Approve failed", error);
      showAlert(readError(error, "Could not approve this post"), "danger");
    } finally {
      setLoading(false);
    }
  };
  //Delete Post
  const [selectPostIds, setSelectPostIds] = useState<string[]>([]);
  const countPost = selectPostIds.length;
  //Delele post method
  const handleDeletePosts = async (ids: string[]) => {
    if (countPost <= 0) return;
    const confirmDelete = await confirm({
      title: `Delete ${plural(countPost, "post")}?`,
      text: "Deleted posts move to the recycle bin. You can restore them from there.",
      action: "Delete",
    });
    if (confirmDelete) {
      try {
        setLoading(true);
        await postApi.deletePosts(ids, true);
        showAlert(
          `Moved ${plural(ids.length, "post")} to the recycle bin`,
          "success",
        );
        if (post.length === ids.length && pageNumber > 1) {
          setPageNumber((prev) => prev - 1);
          void counts.reload();
        } else {
          await refresh();
        }

        setSelectPostIds([]);
      } catch (error) {
        console.log(error, `Can not delete post with id = ${ids}`);
        showAlert("Could not delete the selected posts", "danger");
      } finally {
        setLoading(false);
      }
    }
  };

  //Select row
  const handleToggleSelectPost = (id: string) => {
    setSelectPostIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };
  //Select All Post
  const handleToggleSelectAllPost = () => {
    if (selectPostIds.length === post.length) {
      setSelectPostIds([]);
    } else {
      setSelectPostIds(post.map((x) => x.id));
    }
  };
  // Reset page
  useEffect(() => {
    setPageNumber(1);
  }, [filter]);

  const loadPosts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await postApi.getPostByAdmin(
        keyword,
        filter,
        pageNumber,
        pageSize,
        true,
      );
      const data = res.data;

      setPageCount(data.pageCount);
      setPost(data.results);
      setLoadFailed(false);
    } catch (error) {
      console.log("Fetch post failed", error);
      setLoadFailed(true);
    } finally {
      setLoading(false);
      setSelectPostIds([]);
    }
  }, [keyword, filter, pageNumber, pageSize]);
  useEffect(() => {
    loadPosts();
  }, [loadPosts]);
  return (
    <div className="ad-page">
      <PageHeader
        title="Posts"
        description="Open a post to read it, then approve or reject it."
      >
        <Button
          icon={<BsRecycle aria-hidden />}
          onClick={() => setShowDeletedPost(true)}
        >
          Recycle bin
        </Button>
        <Button
          variant="primary"
          icon={<BsPlusLg aria-hidden />}
          onClick={() => navigate("/new")}
        >
          New post
        </Button>
      </PageHeader>

      <section className="ad-card">
        <StatusTabs
          value={filter}
          options={POST_STATUS_OPTIONS}
          counts={counts.data}
          onChange={handleFilterChange}
        />
        <div className="ad-toolbar">
          <SearchBox
            placeholder="Search posts"
            keyword={keyword}
            onChangeKeyword={(value) => {
              setKeyword(value);
              setPageNumber(1);
            }}
            loadData={loadPosts}
          />
        </div>

        {countPost > 0 && (
          <div className="ad-bulk">
            {plural(countPost, "post")} selected
            <div className="ad-row-actions is-buttons">
              <Button
                icon={<BsArrowLeftRight aria-hidden />}
                onClick={() =>
                  setStatusRequest({
                    posts: post.filter(({ id }) => selectPostIds.includes(id)),
                  })
                }
              >
                Change status
              </Button>
              <Button
                variant="danger"
                icon={<BsTrash3 aria-hidden />}
                onClick={() => handleDeletePosts(selectPostIds)}
              >
                Delete
              </Button>
            </div>
          </div>
        )}

        <PostTable
          post={post}
          loading={loading}
          error={
            loadFailed
              ? { text: "Could not load posts", onRetry: loadPosts }
              : null
          }
          empty={
            <NotFound
              text="No posts found"
              hint={
                keyword || filter
                  ? "Try another search or status."
                  : "New posts will be listed here."
              }
            />
          }
          selectPostIds={selectPostIds}
          handleToggleSelectPost={handleToggleSelectPost}
          handleToggleSelectAllPost={handleToggleSelectAllPost}
          handleApprove={handleApprove}
          handleReject={(p) =>
            setStatusRequest({ posts: [p], next: POST_STATUS.REJECTED })
          }
          handleChangeStatus={(p) => setStatusRequest({ posts: [p] })}
          setShowPostDetail={setShowPostDetail}
        />

        <Paging
          currentPage={pageNumber}
          totalPages={pageCount}
          onPageChange={setPageNumber}
        />
      </section>

      <SoonShelf place="admin-posts" />
      <DeletedPost
        showDeletedPost={showDeletedPost}
        setShowDeletedPost={setShowDeletedPost}
        loadPosts={refresh}
      />
      <PostDetail
        loading={loading}
        onRetry={loadPostById}
        postDetail={postDetail}
        showPostDetail={showPostDetail}
        setShowPostDetail={setShowPostDetail}
        handleApprove={handleApprove}
        handleReject={(p) =>
          setStatusRequest({ posts: [p], next: POST_STATUS.REJECTED })
        }
        handleChangeStatus={(p) => setStatusRequest({ posts: [p] })}
      />
      {statusRequest && (
        <StatusDialog
          {...statusRequest}
          onClose={(stale) => {
            setStatusRequest(null);
            if (stale) void refresh();
          }}
          onChanged={(text, done) => {
            if (done) {
              setStatusRequest(null);
              setShowPostDetail(null);
            }
            showAlert(text, "success");
            void refresh();
          }}
        />
      )}
      {confirmDialog}
      <Toast
        showToast={showToast}
        message={message}
        alertColor={alertColor}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
}
