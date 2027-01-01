import { useState } from "react";
import type { UpdateUserDto, UserDto } from "../../../api/system/user.api";
import AvatarField from "../../../components/admin/AvatarField";
import Badge from "../../../components/admin/Badge";
import Button from "../../../components/admin/Button";
import ErrorState from "../../../components/admin/ErrorState";
import Field from "../../../components/admin/Field";
import FollowLists from "../../../components/admin/FollowLists";
import { formatDateTime } from "../../../components/admin/format";
import Modal from "../../../components/admin/Modal";
import SkeletonRows from "../../../components/admin/SkeletonRows";
import useConfirm from "../../../components/admin/useConfirm";

interface Props {
  loading: boolean;
  onRetry: () => void;
  userDetail: UserDto | null;
  updateUser: UpdateUserDto;
  setUpdateUser: (user: UpdateUserDto) => void;
  showUserDetail: string | null;
  setShowUserDetail: (id: string | null) => void;
  putUser: () => void;
}

export default function UserDetail({
  loading,
  onRetry,
  updateUser,
  setUpdateUser,
  userDetail,
  showUserDetail,
  setShowUserDetail,
  putUser,
}: Props) {
  const { confirm, dialog: confirmDialog } = useConfirm();
  const [uploading, setUploading] = useState(false);

  if (!showUserDetail) return null;
  const close = () => setShowUserDetail(null);

  // Người vừa xem trước đó vẫn còn trong bộ nhớ khi người mới đang tải
  if (!userDetail || userDetail.id !== showUserDetail)
    return (
      <Modal title="User" size="lg" onClose={close}>
        {loading ? (
          <SkeletonRows />
        ) : (
          <ErrorState text="Could not open this user" onRetry={onRetry} />
        )}
      </Modal>
    );

  const changeActive = async (checked: boolean) => {
    if (!checked) {
      const confirmed = await confirm({
        title: "Block this user?",
        text: `${userDetail.userName} will be blocked after you save the changes.`,
        action: "Block",
      });

      if (!confirmed) return;
    }

    setUpdateUser({
      ...updateUser,
      isActive: checked,
    });
  };

  const readOnly = (label: string, value: string) => (
    <Field label={label}>
      {(id) => <input id={id} className="ad-input" value={value} readOnly />}
    </Field>
  );

  return (
    <>
      <Modal
        title="User details"
        size="lg"
        onClose={close}
        onSubmit={(event) => {
          event.preventDefault();
          putUser();
        }}
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={uploading}
            >
              {loading ? "Please wait..." : "Save changes"}
            </Button>
          </>
        }
      >
        <div className="ad-form">
          <div>
            <strong>{userDetail.fullName || userDetail.userName}</strong>{" "}
            {userDetail.emailConfirmed ? (
              <Badge tone="success">Email verified</Badge>
            ) : (
              <Badge tone="warning">Email not verified</Badge>
            )}
          </div>
          <AvatarField
            name={userDetail.fullName || userDetail.userName}
            value={updateUser.avatar}
            onBusy={setUploading}
            onChange={(avatar) => setUpdateUser({ ...updateUser, avatar })}
          />

          <div className="ad-form ad-form-2">
            <Field label="First name">
              {(id) => (
                <input
                  id={id}
                  className="ad-input"
                  value={updateUser.firstName ?? ""}
                  onChange={(e) =>
                    setUpdateUser({ ...updateUser, firstName: e.target.value })
                  }
                />
              )}
            </Field>
            <Field label="Last name">
              {(id) => (
                <input
                  id={id}
                  className="ad-input"
                  value={updateUser.lastName ?? ""}
                  onChange={(e) =>
                    setUpdateUser({ ...updateUser, lastName: e.target.value })
                  }
                />
              )}
            </Field>
            <Field label="Date of birth">
              {(id) => (
                <input
                  id={id}
                  type="date"
                  className="ad-input"
                  // Máy chủ trả cả giờ, ô ngày chỉ nhận phần yyyy-mm-dd
                  value={updateUser.dob?.slice(0, 10) ?? ""}
                  onChange={(e) =>
                    setUpdateUser({ ...updateUser, dob: e.target.value })
                  }
                />
              )}
            </Field>
            <div className="ad-field">
              <span className="ad-label">Account status</span>
              <label className="ad-switch">
                <input
                  type="checkbox"
                  role="switch"
                  checked={Boolean(updateUser.isActive)}
                  onChange={(e) => void changeActive(e.target.checked)}
                />
                {updateUser.isActive ? "Active" : "Blocked"}
              </label>
            </div>
            {readOnly("Username", userDetail.userName)}
            {readOnly("Email", userDetail.email ?? "")}
            {readOnly("Joined", formatDateTime(userDetail.dateCreated))}
            {readOnly("Last sign-in", formatDateTime(userDetail.lastLoginDate))}
          </div>

          <FollowLists key={userDetail.id} userId={userDetail.id} />
        </div>
      </Modal>
      {confirmDialog}
    </>
  );
}
