import { useEffect, useState, useCallback } from "react";
import { BsPlusLg, BsTrash3 } from "react-icons/bs";
import { tagApi } from "../../api/content/tag.api";
import type { TagResponse } from "../../api/content/tag.api";
import Button from "../../components/admin/Button";
import { plural } from "../../components/admin/format";
import PageHeader from "../../components/admin/PageHeader";
import useConfirm from "../../components/admin/useConfirm";
import NotFound from "../../components/common/NotFound";
import Paging from "../../components/common/PagingComponent";
import SearchBox from "../../components/common/SearchBox";
import Toast from "../../components/common/Toast";
import TagCreateDrawer from "../../pages/content/TagUI/CreateTagUI";
import TagTable from "../../pages/content/TagUI/TagUI";
import SoonShelf from "../../components/ui/SoonShelf";

export default function TagList() {
  const [tags, setTags] = useState<TagResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const { confirm, dialog: confirmDialog } = useConfirm();

  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 10;
  const [keyword, setKeyword] = useState("");
  const [pageCount, setPageCount] = useState(1);

  const [visible, setVisible] = useState(false);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [name, setName] = useState("");
  //toast
  const [message, setMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [alertColor, setAlertColor] = useState<"success" | "danger">("success");
  const showAlert = (message: string, color: "success" | "danger") => {
    setMessage(message);
    setAlertColor(color);
    setShowToast(true);
  };

  // ======================
  // Load Tag By Id (EDIT)
  // ======================
  const loadById = async (id: string) => {
    try {
      const res = await tagApi.getById(id);
      const data = res.data;

      setName(data.name);
      setSelectedId(id);

      setVisible(true);
    } catch (error) {
      console.error("Load tag failed:", error);
      showAlert("Could not open this tag", "danger");
    }
  };

  // ======================
  // SAVE (Create + Update)
  // ======================
  const handleSave = async (name: string) => {
    try {
      if (selectedId) {
        await tagApi.update(selectedId, { name });

        showAlert("Tag updated", "success");
      } else {
        await tagApi.create({ name });

        showAlert("Tag created", "success");
      }

      setVisible(false);

      setSelectedId(null);

      setName("");

      await loadTags();
    } catch (error) {
      console.error("Save failed:", error);
      showAlert("Could not save this tag", "danger");
    }
  };

  // ======================
  // Load Tags
  // ======================
  const loadTags = useCallback(async () => {
    try {
      setLoading(true);

      const res = await tagApi.getPaging({
        keyword,
        pageNumber,
        pageSize,
      });

      const data = res.data;

      setTags(data.results);
      setLoadFailed(false);

      setPageCount(data.pageCount);
    } catch (error) {
      console.error("Failed to load tags:", error);
      setLoadFailed(true);
    } finally {
      setLoading(false);

      setSelectedIds([]);
    }
  }, [keyword, pageNumber, pageSize]);

  useEffect(() => {
    loadTags();
  }, [loadTags]);

  // ======================
  // Select Row
  // ======================
  const toggleSelectItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  // ======================
  // Delete One
  // ======================
  const handleDelete = async (id: string) => {
    const confirmDelete = await confirm({
      title: "Delete this tag?",
      text: "This cannot be undone.",
      action: "Delete",
    });
    if (!confirmDelete) return;

    try {
      await tagApi.delete([id]);

      await loadTags();

      showAlert("Tag deleted", "success");
    } catch (error) {
      console.error("Delete failed:", error);

      showAlert("Could not delete this tag", "danger");
    }
  };

  // ======================
  // Delete Selected
  // ======================
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;

    const confirmDelete = await confirm({
      title: `Delete ${plural(selectedIds.length, "tag")}?`,
      text: "This cannot be undone.",
      action: "Delete",
    });
    if (!confirmDelete) return;

    try {
      await tagApi.delete(selectedIds);

      await loadTags();

      showAlert("Tag deleted", "success");

      setSelectedIds([]);
    } catch (error) {
      console.error("Delete failed:", error);
      showAlert("Could not delete the selected tags", "danger");
    }
  };

  return (
    <div className="ad-page">
      <PageHeader
        title="Tags"
        description="Tags help readers find posts on the same topic."
      >
        <Button
          variant="primary"
          icon={<BsPlusLg aria-hidden />}
          onClick={() => {
            setSelectedId(null);
            setName("");
            setVisible(true);
          }}
        >
          New tag
        </Button>
      </PageHeader>

      <section className="ad-card">
        <div className="ad-toolbar">
          <SearchBox
            placeholder="Search tags"
            keyword={keyword}
            onChangeKeyword={(value) => {
              setKeyword(value);
              setPageNumber(1);
            }}
            loadData={() => setPageNumber(1)}
          />
        </div>

        {selectedIds.length > 0 && (
          <div className="ad-bulk">
            {plural(selectedIds.length, "tag")} selected
            <Button
              variant="danger"
              icon={<BsTrash3 aria-hidden />}
              onClick={handleDeleteSelected}
            >
              Delete
            </Button>
          </div>
        )}

        <TagTable
          tags={tags}
          loading={loading}
          error={
            loadFailed
              ? { text: "Could not load tags", onRetry: loadTags }
              : null
          }
          empty={
            <NotFound
              text="No tags found"
              hint={keyword ? "Try another search." : "Create the first tag."}
            />
          }
          selectedIds={selectedIds}
          toggleSelectItem={toggleSelectItem}
          onDelete={handleDelete}
          onEdit={loadById}
        />

        <Paging
          currentPage={pageNumber}
          totalPages={pageCount}
          onPageChange={setPageNumber}
        />
      </section>

      <SoonShelf place="admin-tags" />
      <TagCreateDrawer
        visible={visible}
        name={name}
        setName={setName}
        onClose={() => setVisible(false)}
        onSave={handleSave}
        selectedId={selectedId}
      />
      {confirmDialog}
      <Toast
        message={message}
        showToast={showToast}
        alertColor={alertColor}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
}
