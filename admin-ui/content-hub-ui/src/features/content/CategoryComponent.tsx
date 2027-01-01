import { useCallback, useEffect, useMemo, useState } from "react";
import { BsPlusLg, BsTrash3 } from "react-icons/bs";
import {
  categoryApi,
  type CategoryRequest,
  type CategoryResponse,
} from "../../api/content/category.api";
import Button from "../../components/admin/Button";
import FilterSelect from "../../components/admin/FilterSelect";
import PageHeader from "../../components/admin/PageHeader";
import useConfirm from "../../components/admin/useConfirm";
import NotFound from "../../components/common/NotFound";
import Paging from "../../components/common/PagingComponent";
import { readError } from "../../components/common/readError";
import SearchBox from "../../components/common/SearchBox";
import useToast from "../../components/common/useToast";
import CategoryForm from "../../pages/content/CategoryUI/CategoryForm";
import CategoryTable from "../../pages/content/CategoryUI/CategoryTable";
import { plainText, toRows, type CategoryRow } from "./categoryTree";
import "../../pages/content/CategoryUI/Category.css";

const PAGE_SIZE = 20;
const FILTERS = [
  { value: "all", label: "All" },
  { value: "visible", label: "Visible" },
  { value: "hidden", label: "Hidden" },
];

interface Editing {
  category?: CategoryRow;
  parentId?: string | null;
}

export default function CategoryManagement() {
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<Editing | null>(null);
  const { confirm, dialog } = useConfirm();
  const { notify, toast } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    setSelectedIds([]);
    try {
      const all = await categoryApi.getAll();
      setCategories(all);
      setLoadFailed(false);
      return all;
    } catch {
      setLoadFailed(true);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const rows = useMemo(() => toRows(categories), [categories]);
  const found = useMemo(() => {
    const wanted = plainText(keyword);
    return rows.filter(
      (row) =>
        (filter === "all" || row.isActive === (filter === "visible")) &&
        (!wanted ||
          plainText(row.name).includes(wanted) ||
          row.slug.includes(wanted)),
    );
  }, [rows, keyword, filter]);

  const pageCount = Math.ceil(found.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(1, pageCount));
  const shown = found.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const show = (next: () => void) => {
    next();
    setPage(1);
    setSelectedIds([]);
  };

  const save = async (data: CategoryRequest, id?: string) => {
    try {
      if (id) await categoryApi.update(id, data);
      else await categoryApi.create(data);
      setEditing(null);
      notify(id ? "Category updated" : "Category created");
      await load();
    } catch (error) {
      // Máy chủ có thể lưu xong mục con rồi mới lỗi lúc trả kết quả,
      // nên xem lại danh sách trước khi báo thất bại
      const latest = id ? null : await load();
      if (latest?.some(({ slug }) => slug === data.slug)) {
        setEditing(null);
        notify("Category created");
        return;
      }
      notify(readError(error, "Could not save this category"), "danger");
    }
  };

  const toggleActive = async ({
    id,
    name,
    slug,
    parentId,
    isActive,
    sortOrder,
  }: CategoryRow) => {
    try {
      await categoryApi.update(id, {
        name,
        slug,
        parentId,
        sortOrder,
        isActive: !isActive,
      });
      notify(isActive ? "Category hidden" : "Category is visible");
      await load();
    } catch (error) {
      notify(readError(error, "Could not change this category"), "danger");
    }
  };

  const remove = async (ids: string[]) => {
    const blocked = rows.find(
      (row) =>
        ids.includes(row.id) &&
        rows.some(
          (child) => child.parentId === row.id && !ids.includes(child.id),
        ),
    );
    if (blocked) {
      notify(
        `Delete or move the subcategories of ${blocked.name} first`,
        "danger",
      );
      return;
    }
    const accepted = await confirm({
      title: `Delete ${ids.length === 1 ? "this category" : `${ids.length} categories`}?`,
      text: "Categories that contain posts cannot be deleted. This cannot be undone.",
      action: "Delete",
    });
    if (!accepted) return;
    try {
      // Xoá mục con trước mục cha
      const order = rows.filter(({ id }) => ids.includes(id)).reverse();
      await categoryApi.delete(order.map(({ id }) => id));
      notify(ids.length === 1 ? "Category deleted" : "Categories deleted");
      await load();
    } catch (error) {
      notify(
        readError(error, "Could not delete. Check that it contains no posts."),
        "danger",
      );
    }
  };

  const filtered = Boolean(keyword) || filter !== "all";

  return (
    <div className="ad-page">
      <PageHeader
        title="Categories"
        description="Sort posts into topics, with up to two levels."
      >
        <Button
          variant="primary"
          icon={<BsPlusLg aria-hidden />}
          disabled={loadFailed}
          onClick={() => setEditing({})}
        >
          New category
        </Button>
      </PageHeader>

      <section className="ad-card">
        <div className="ad-toolbar">
          <SearchBox
            placeholder="Search categories"
            keyword={keyword}
            onChangeKeyword={(value) => show(() => setKeyword(value))}
            loadData={() => void load()}
          />
          <div className="ad-toolbar-end">
            <span className="ad-count">
              <strong>{categories.length}</strong> in total
            </span>
            <FilterSelect
              label="Show"
              value={filter}
              options={FILTERS}
              onChange={(value) => show(() => setFilter(value))}
            />
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="ad-bulk">
            {selectedIds.length === 1
              ? "1 category"
              : `${selectedIds.length} categories`}{" "}
            selected
            <Button
              variant="danger"
              icon={<BsTrash3 aria-hidden />}
              onClick={() => void remove(selectedIds)}
            >
              Delete
            </Button>
          </div>
        )}

        <CategoryTable
          rows={shown}
          loading={loading}
          error={
            loadFailed
              ? {
                  text: "Could not load categories",
                  onRetry: () => void load(),
                }
              : null
          }
          empty={
            <NotFound
              text="No categories found"
              hint={
                filtered
                  ? "Try another search or filter."
                  : "Create the first category."
              }
            />
          }
          selectedIds={selectedIds}
          onSelect={setSelectedIds}
          onEdit={(category) => setEditing({ category })}
          onAddChild={({ id }) => setEditing({ parentId: id })}
          onToggleActive={(row) => void toggleActive(row)}
          onDelete={(ids) => void remove(ids)}
        />

        <Paging
          currentPage={currentPage}
          totalPages={loadFailed ? 0 : pageCount}
          onPageChange={(next) => {
            setPage(next);
            setSelectedIds([]);
          }}
        />
      </section>

      {editing && (
        <CategoryForm
          {...editing}
          categories={rows}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      {dialog}
      {toast}
    </div>
  );
}
