import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  BsPersonCheck,
  BsPersonSlash,
  BsPlusLg,
  BsTrash3,
} from "react-icons/bs";
import {
  type UpdateUserDto,
  userApi,
  type UserDto,
} from "../../api/system/user.api";
import Button from "../../components/admin/Button";
import FilterSelect from "../../components/admin/FilterSelect";
import { plural } from "../../components/admin/format";
import PageHeader from "../../components/admin/PageHeader";
import useConfirm from "../../components/admin/useConfirm";
import NotFound from "../../components/common/NotFound";
import Paging from "../../components/common/PagingComponent";
import SearchBox from "../../components/common/SearchBox";
import { readError } from "../../components/common/readError";
import Toast from "../../components/common/Toast";
import type { RootState } from "../../components/layouts/store/store";
import UserDetail from "../../pages/system/User/UserDetail";
import UserTable from "../../pages/system/User/UserTable";
import SoonShelf from "../../components/ui/SoonShelf";

const USER_FILTER = {
  ADMIN: "admin",
  OLD_USER: "old_user",
  NEW_USER: "new_user",
  NOT_ACTIVE: "not_active",
} as const;
const FILTER_OPTIONS = [
  { value: "All", label: "Active" },
  { value: USER_FILTER.ADMIN, label: "Admins" },
  { value: USER_FILTER.NEW_USER, label: "Newest first" },
  { value: USER_FILTER.OLD_USER, label: "Oldest first" },
  { value: USER_FILTER.NOT_ACTIVE, label: "Blocked" },
];

export default function UserManagement() {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 10;
  const [pageCount, setPageCount] = useState(1);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Dashboard mở sẵn danh sách bị khoá qua địa chỉ ?show=not_active
  const [filter, setFilter] = useState(() => {
    const show = params.get("show") ?? "";
    return FILTER_OPTIONS.some(({ value }) => value === show) ? show : "";
  });
  const [keyword, setKeyWord] = useState("");
  const [totalUsers, setTotalUsers] = useState(0);
  //User Detail + Update
  const [showUserDetail, setShowUserDetail] = useState<string | null>(null);
  const [userDetail, setUserDetail] = useState<UserDto | null>(null);
  const [updateUser, setUpdateUser] = useState<UpdateUserDto>({
    firstName: "",
    lastName: "",
    dob: "",
    avatar: "",
    isActive: true,
  });
  //Alert
  const [alertColor, setAlertColor] = useState<"success" | "danger">("success");
  const [message, setMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const showAlert = (message: string, color: "success" | "danger") => {
    setMessage(message);
    setAlertColor(color);
    setShowToast(true);
  };
  //Select rows
  const myId = useSelector((state: RootState) => state.auth.user?.userId);
  const { confirm, dialog: confirmDialog } = useConfirm();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [working, setWorking] = useState(false);
  const countUser = selectedIds.length;
  const showingBlocked = filter === USER_FILTER.NOT_ACTIVE;

  const runOnSelected = async (
    question: { title: string; text: string; action: string } | null,
    action: () => Promise<unknown>,
    done: string,
    failed: string,
  ) => {
    if (question && selectedIds.some((id) => id === myId)) {
      showAlert("You cannot block or delete your own account", "danger");
      return;
    }
    if (question && !(await confirm(question))) return;
    try {
      setWorking(true);
      await action();
      showAlert(done, "success");
      // Cả trang vừa biến mất khỏi danh sách thì lùi về trang trước
      if (users.length === countUser && pageNumber > 1)
        setPageNumber((prev) => prev - 1);
      else await loadUser();
    } catch (error) {
      showAlert(readError(error, failed), "danger");
      await loadUser();
    } finally {
      setWorking(false);
    }
  };

  const blockUsers = () =>
    runOnSelected(
      {
        title: `Block ${plural(countUser, "user")}?`,
        text: "Blocked accounts move to the Blocked list. You can unblock them there.",
        action: "Block",
      },
      () => userApi.deleteUsers(selectedIds, true),
      `Blocked ${plural(countUser, "user")}`,
      "Could not block these users",
    );

  const unblockUsers = () =>
    runOnSelected(
      null,
      () =>
        Promise.all(
          users
            .filter(({ id }) => selectedIds.includes(id))
            .map(({ id, firstName, lastName, dob, avatar }) =>
              userApi.updateUser(id, {
                firstName,
                lastName,
                dob,
                avatar,
                isActive: true,
              }),
            ),
        ),
      `Unblocked ${plural(countUser, "user")}`,
      "Could not unblock every user",
    );

  const deleteUsers = () =>
    runOnSelected(
      {
        title: `Delete ${plural(countUser, "user")} forever?`,
        text: "Their accounts are removed for good. This cannot be undone. To stop someone from signing in, block them instead.",
        action: "Delete forever",
      },
      () => userApi.deleteUsers(selectedIds, false),
      `Deleted ${plural(countUser, "user")}`,
      "Could not delete. Accounts that still have content can be blocked instead.",
    );

  const putUser = async () => {
    try {
      setLoading(true);
      if (showUserDetail) {
        const res = await userApi.updateUser(showUserDetail, {
          ...updateUser,
          dob: updateUser.dob || null, // máy chủ không nhận chuỗi trống
        });
        showAlert(res.data.message, "success");
        await loadUser();
      }
    } catch (error) {
      console.log(error, "Can not update user");
      showAlert(readError(error, "Could not save this user"), "danger");
    } finally {
      setLoading(false);
    }
  };
  const loadUserDetail = async () => {
    try {
      setLoading(true);
      if (showUserDetail) {
        const res = await userApi.getById(showUserDetail);
        const data = res.data;
        setUserDetail(data);
        setUpdateUser({
          firstName: data.firstName,
          lastName: data.lastName,
          dob: data.dob,
          avatar: data.avatar,
          isActive: data.isActive,
        });
      }
    } catch (error) {
      console.log(error, "Load user detail failed");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadUserDetail();
  }, [showUserDetail]);
  //Load user
  const loadUser = useCallback(async () => {
    try {
      setLoading(true);
      const res = await userApi.getUserPaging({
        filter,
        keyword,
        pageNumber,
        pageSize,
      });
      const data = res.data.results;
      setUsers(data);
      setLoadFailed(false);
      setTotalUsers(res.data.totalCount);
      setPageCount(res.data.pageCount);
    } catch (error) {
      console.log(error, "load user failed!!!");
      setLoadFailed(true);
    } finally {
      setLoading(false);
      setSelectedIds([]);
    }
  }, [filter, keyword, pageNumber, pageSize]);
  useEffect(() => {
    loadUser();
  }, [loadUser]);
  //hadle filter change
  const handleFilterChange = (value: string) => {
    setFilter(value === "All" ? "" : value);
    setPageNumber(1);
  };
  return (
    <div className="ad-page">
      <PageHeader
        title="Users"
        description="Open an account to edit it, or tick several to block or delete them."
      >
        <Button
          variant="primary"
          icon={<BsPlusLg aria-hidden />}
          onClick={() => navigate("/admin/users/newUser")}
        >
          New user
        </Button>
      </PageHeader>

      <section className="ad-card">
        <div className="ad-toolbar">
          <SearchBox
            placeholder="Search users"
            keyword={keyword}
            onChangeKeyword={(value) => {
              setKeyWord(value);
              setPageNumber(1);
            }}
            loadData={loadUser}
          />
          <div className="ad-toolbar-end">
            <span className="ad-count">
              <strong>{totalUsers}</strong> in total
            </span>
            <FilterSelect
              label="Show"
              value={filter || "All"}
              options={FILTER_OPTIONS}
              onChange={handleFilterChange}
            />
          </div>
        </div>

        {countUser > 0 && (
          <div className="ad-bulk">
            {plural(countUser, "user")} selected
            <div className="ad-actions">
              {showingBlocked ? (
                <Button
                  icon={<BsPersonCheck aria-hidden />}
                  disabled={working}
                  onClick={() => void unblockUsers()}
                >
                  Unblock
                </Button>
              ) : (
                <Button
                  icon={<BsPersonSlash aria-hidden />}
                  disabled={working}
                  onClick={() => void blockUsers()}
                >
                  Block
                </Button>
              )}
              <Button
                variant="danger"
                icon={<BsTrash3 aria-hidden />}
                disabled={working}
                onClick={() => void deleteUsers()}
              >
                Delete forever
              </Button>
            </div>
          </div>
        )}

        <UserTable
          selectedIds={selectedIds}
          onSelect={setSelectedIds}
          users={users}
          loading={loading}
          error={
            loadFailed
              ? { text: "Could not load users", onRetry: loadUser }
              : null
          }
          empty={
            <NotFound
              text="No users found"
              hint="Try another search or filter."
            />
          }
          setShowUserDetail={setShowUserDetail}
        />

        <Paging
          currentPage={pageNumber}
          totalPages={pageCount}
          onPageChange={setPageNumber}
        />
      </section>

      <SoonShelf place="admin-users" />
      <UserDetail
        loading={loading}
        onRetry={loadUserDetail}
        updateUser={updateUser}
        setUpdateUser={setUpdateUser}
        userDetail={userDetail}
        showUserDetail={showUserDetail}
        setShowUserDetail={setShowUserDetail}
        putUser={putUser}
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
