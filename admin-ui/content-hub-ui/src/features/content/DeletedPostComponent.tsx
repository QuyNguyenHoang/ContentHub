import { useCallback, useEffect, useState } from "react";
import { BsArrowCounterclockwise, BsTrash3 } from "react-icons/bs";
import { postApi, type PostResponse } from "../../api/content/post.api";
import Button from "../../components/admin/Button";
import FilterSelect from "../../components/admin/FilterSelect";
import { plural } from "../../components/admin/format";
import useConfirm from "../../components/admin/useConfirm";
import NotFound from "../../components/common/NotFound";
import Paging from "../../components/common/PagingComponent";
import SearchBox from "../../components/common/SearchBox";
import Toast from "../../components/common/Toast";
import DeletedPostTable from "../../pages/content/PostUI/DeletedPostTable";

const SORT_OPTIONS = [
  { value: "", label: "Default" },
  { value: "newest", label: "Newest first" },
  { value: "date", label: "Oldest first" },
];

interface Props {
  loadPosts: () => void;
}
export default function DeletedPosts({ loadPosts }: Props) {
  const [deletedPost, setDeletedPost] = useState<PostResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const { confirm, dialog: confirmDialog } = useConfirm();
  const [filter, setFilter] = useState("");
  const [keyword, setKeyWord] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPage, settotalPage] = useState(1);
  //Toast
  const [alertColor, setAlertColor] = useState<"success" | "danger">("success");
  const [message, setMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const showAlert = (message: string, color: "success" | "danger") => {
    setMessage(message);
    setAlertColor(color);
    setShowToast(true);
  };
  const pageSize = 10;
  //Reset page
  useEffect(() => {
    setPageNumber(1);
  }, [filter]);
  //load deleted post
  const loadDeletedPosts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await postApi.listPostDeleted({
        keyword,
        filter,
        pageNumber,
        pageSize,
      });
      const data = res.data;
      settotalPage(data.pageCount);
      setDeletedPost(data.results);
      setLoadFailed(false);
    } catch (error) {
      console.log(error, "Load deleted post failed!!!");
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [keyword, filter, pageNumber, pageSize]);
  useEffect(() => {
    loadDeletedPosts();
  }, [loadDeletedPosts]);
  //Restore deleted post
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  //Select 1 item
  const handleSelected = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };
  //Select toggle item
  const handleToggleSelected = () => {
    if (selectedIds.length === deletedPost.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(deletedPost.map((p) => p.id));
    }
  };
  //Delete permanently

  const handleDeletePermanently = async (ids: string[]) => {
    const confirmDeletePermanently = await confirm({
      title: `Delete ${plural(ids.length, "post")} forever?`,
      text: "This cannot be undone.",
      action: "Delete forever",
    });
    if (confirmDeletePermanently) {
      try {
        setLoading(true);
        const res = await postApi.deletePosts(ids, false);
        const deleteCount = res.data;
        showAlert(`Deleted ${plural(deleteCount, "post")} forever`, "success");
        await loadDeletedPosts();
        setSelectedIds([]);
      } catch (error) {
        console.log(error, `Delete ${ids.length} failed!!!`);
        showAlert("Could not delete the selected posts", "danger");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleRestore = async (ids: string[]) => {
    try {
      setLoading(true);
      await postApi.restoreDeletedPost(ids);
      showAlert(`Restored ${plural(ids.length, "post")}`, "success");
      setSelectedIds([]);
      await loadDeletedPosts();
      await loadPosts();
    } catch (error) {
      console.log(error, "Restore post failed!!!");
      showAlert("Could not restore the selected posts", "danger");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="ad-toolbar">
        <SearchBox
          placeholder="Search deleted posts"
          keyword={keyword}
          onChangeKeyword={(value) => {
            setKeyWord(value);
            setPageNumber(1);
          }}
          loadData={loadDeletedPosts}
        />
        <div className="ad-toolbar-end">
          <FilterSelect
            label="Sort by"
            value={filter}
            options={SORT_OPTIONS}
            onChange={setFilter}
          />
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="ad-bulk">
          {plural(selectedIds.length, "post")} selected
          <div className="ad-actions">
            <Button
              icon={<BsArrowCounterclockwise aria-hidden />}
              onClick={() => handleRestore(selectedIds)}
            >
              Restore
            </Button>
            <Button
              variant="danger"
              icon={<BsTrash3 aria-hidden />}
              onClick={() => handleDeletePermanently(selectedIds)}
            >
              Delete forever
            </Button>
          </div>
        </div>
      )}

      <DeletedPostTable
        deletedPost={deletedPost}
        loading={loading}
        error={
          loadFailed
            ? {
                text: "Could not load deleted posts",
                onRetry: loadDeletedPosts,
              }
            : null
        }
        empty={
          <NotFound
            text={keyword ? "No deleted posts found" : "Recycle bin is empty"}
            hint={
              keyword ? "Try another search." : "Deleted posts are kept here."
            }
          />
        }
        selectedIds={selectedIds}
        handleRestore={handleRestore}
        handleSelected={handleSelected}
        handleToggleSelected={handleToggleSelected}
      />
      <Paging
        currentPage={pageNumber}
        totalPages={totalPage}
        onPageChange={setPageNumber}
      />

      {confirmDialog}
      <Toast
        showToast={showToast}
        message={message}
        alertColor={alertColor}
        onClose={() => setShowToast(false)}
      />
    </>
  );
}
