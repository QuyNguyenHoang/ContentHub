import { useEffect, useState, useCallback } from "react";
import { jwtDecode } from "jwt-decode";
import { BsPlusLg, BsTrash3 } from "react-icons/bs";
import { seriesApi } from "../../api/content/series.api";
import type {
  SeriesResponse,
  SeriesRequest,
} from "../../api/content/series.api";
import Button from "../../components/admin/Button";
import FilterSelect from "../../components/admin/FilterSelect";
import PageHeader from "../../components/admin/PageHeader";
import useConfirm from "../../components/admin/useConfirm";
import NotFound from "../../components/common/NotFound";
import Paging from "../../components/common/PagingComponent";
import SearchBox from "../../components/common/SearchBox";
import Toast from "../../components/common/Toast";
import SeriesCreateDrawer from "../../pages/content/SeriesUI/SeriesForm";
import SeriesTable from "../../pages/content/SeriesUI/SeriesUI";

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "deleted", label: "Deleted" },
];

interface JwtPayload {
  userId?: string;
  sub?: string;
}
export default function SeriesList() {
  const [series, setSeries] = useState<SeriesResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const { confirm, dialog: confirmDialog } = useConfirm();
  const [keyword, setKeyword] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 10;
  const [pageCount, setPageCount] = useState(1);
  const [filter, setFilter] = useState("active");

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  //Toast
  const [alertColor, setAlertColor] = useState<"success" | "danger">("success");
  const [message, setMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  //field
  const [visible, setVisible] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [seriesRequest, setSeriesRequest] = useState<SeriesRequest>({
    name: "",
    description: "",
    sortOrder: 0,
    seoKeywords: "",
    seoDescription: "",
    thumbnail: "",
    content: "",
    userId: "",
  });

  const showAlert = (message: string, color: "success" | "danger") => {
    setMessage(message);
    setAlertColor(color);
    setShowToast(true);
  };
  //upload Thubnail

  const getUserIdFromToken = (): string | null => {
    const token = localStorage.getItem("access_token");

    if (!token) return null;

    try {
      const decoded = jwtDecode<JwtPayload>(token);
      return decoded.userId || decoded.sub || null;
    } catch (error) {
      console.error("Token decode failed", error);
      return null;
    }
  };

  const handleCreate = () => {
    setSelectedId(null);

    const userId = getUserIdFromToken();

    setSeriesRequest({
      name: "",
      description: "",
      sortOrder: 0,
      seoKeywords: "",
      seoDescription: "",
      thumbnail: "",
      content: "",
      userId: userId ?? undefined,
    });

    setVisible(true);
  };
  //handleEdit
  const handleEdit = async (id: string) => {
    setSelectedId(id);
    await loadById(id);
    setVisible(true);
  };
  //Close form
  const closeDrawer = () => {
    setVisible(false);
    setSelectedId(null);
  };
  //Select All
  const toggleSelectAll = () => {
    if (selectedIds.length === series.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(series.map((x) => x.id));
    }
  };

  //Save
  const handleSave = async () => {
    try {
      if (selectedId) {
        // UPDATE
        await seriesApi.updateSeries(selectedId, seriesRequest);
        showAlert("Series updated", "success");
      } else {
        // CREATE
        await seriesApi.createSeries(seriesRequest);
        showAlert("Series created", "success");
      }

      await loadSeries(); // reload list

      setVisible(false); // close drawer
    } catch (error) {
      console.error("Save failed", error);
      showAlert("Could not save this series", "danger");
    }
  };
  //load by id
  const loadById = async (id: string) => {
    try {
      const res = await seriesApi.getSeriesById(id);
      const data = res.data;

      setSeriesRequest({
        name: data.name,
        description: data.description ?? "",
        sortOrder: data.sortOrder,
        seoKeywords: data.seoKeywords ?? "",
        seoDescription: data.seoDescription ?? "",
        thumbnail: data.thumbnail ?? "",
        content: data.content ?? "",
        userId: data.userId ?? "",
      });
    } catch (error) {
      console.error("Load failed", error);
      showAlert("Could not load this series", "danger");
    }
  };
  //Load toast Alert

  //Load Series
  const loadSeries = useCallback(async () => {
    try {
      setLoading(true);

      const res = await seriesApi.getPaging({
        keyword,
        pageNumber,
        pageSize,
        filter,
      });

      const data = res.data;
      setSeries(data.results);
      setLoadFailed(false);
      setPageCount(data.pageCount);
    } catch (error) {
      console.error("Failed to load series", error);
      setLoadFailed(true);
    } finally {
      setLoading(false);
      setSelectedIds([]);
    }
  }, [keyword, pageNumber, pageSize, filter]);

  // reset page khi filter thay đổi
  useEffect(() => {
    setPageNumber(1);
  }, [filter]);

  // load data
  useEffect(() => {
    loadSeries();
  }, [loadSeries]);

  //Select Row
  const toggleSelectItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };
  //delete
  const handleDeleted = async (id: string) => {
    const confirmDelete = await confirm({
      title: "Delete this series?",
      text: "It moves to the Deleted list.",
      action: "Delete",
    });
    if (confirmDelete) {
      try {
        await seriesApi.deleteSeries([id]);
        showAlert("Series deleted", "success");
        await loadSeries();
      } catch (error) {
        console.log("Delete failed!!!", error);
        showAlert("Could not delete this series", "danger");
      }
    }
  };
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) {
      return;
    }
    const confirmDelete = await confirm({
      title: `Delete ${selectedIds.length} series?`,
      text: "They move to the Deleted list.",
      action: "Delete",
    });
    if (confirmDelete) {
      try {
        await seriesApi.deleteSeries(selectedIds);
        showAlert("Series deleted", "success");
        await loadSeries();
        setSelectedIds([]);
      } catch (error) {
        console.log("Can not delete", error);
        showAlert("Could not delete the selected series", "danger");
      }
    }
  };

  return (
    <div className="ad-page">
      <PageHeader
        title="Series"
        description="A series groups posts that belong together."
      >
        <Button
          variant="primary"
          icon={<BsPlusLg aria-hidden />}
          onClick={handleCreate}
        >
          New series
        </Button>
      </PageHeader>

      <section className="ad-card">
        <div className="ad-toolbar">
          <SearchBox
            placeholder="Search series"
            keyword={keyword}
            onChangeKeyword={(value) => {
              setKeyword(value);
              setPageNumber(1);
            }}
            loadData={loadSeries}
          />
          <div className="ad-toolbar-end">
            <FilterSelect
              label="Status"
              value={filter}
              options={FILTER_OPTIONS}
              onChange={setFilter}
            />
          </div>
        </div>

        {selectedIds.length > 0 && (
          <div className="ad-bulk">
            {selectedIds.length} series selected
            <Button
              variant="danger"
              icon={<BsTrash3 aria-hidden />}
              onClick={handleDeleteSelected}
            >
              Delete
            </Button>
          </div>
        )}

        <SeriesTable
          series={series}
          loading={loading}
          error={
            loadFailed
              ? { text: "Could not load series", onRetry: loadSeries }
              : null
          }
          empty={
            <NotFound
              text="No series found"
              hint={
                keyword || filter === "deleted"
                  ? "Try another search or status."
                  : "Create the first series."
              }
            />
          }
          toggleSelectItem={toggleSelectItem}
          toggleSelectAll={toggleSelectAll}
          selectedIds={selectedIds}
          onDelete={handleDeleted}
          onEdit={handleEdit}
        />

        <Paging
          currentPage={pageNumber}
          totalPages={pageCount}
          onPageChange={setPageNumber}
        />
      </section>

      <SeriesCreateDrawer
        visible={visible}
        onClose={closeDrawer}
        onSave={handleSave}
        selectedId={selectedId}
        series={seriesRequest}
        setSeries={setSeriesRequest}
      />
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
