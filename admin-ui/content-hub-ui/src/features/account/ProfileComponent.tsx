import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { userApi, type UserDto } from "../../api/system/user.api";
import AvatarField from "../../components/admin/AvatarField";
import Badge from "../../components/admin/Badge";
import Button from "../../components/admin/Button";
import ErrorState from "../../components/admin/ErrorState";
import Field from "../../components/admin/Field";
import FollowLists from "../../components/admin/FollowLists";
import { formatDateTime } from "../../components/admin/format";
import PageHeader from "../../components/admin/PageHeader";
import SkeletonRows from "../../components/admin/SkeletonRows";
import { readError } from "../../components/common/readError";
import useToast from "../../components/common/useToast";
import SoonButton from "../../components/ui/SoonButton";
import type { RootState } from "../../components/layouts/store/store";
import { today } from "../../pages/auth/register/registerRules";
import SoonShelf from "../../components/ui/SoonShelf";
import "./Profile.css";

const MAX_NAME = 100;

const CONTENT = [
  { to: "/projects", label: "Projects" },
  { to: "/collections", label: "Saved" },
  { to: "/notes", label: "Notes" },
  { to: "/portfolio", label: "Portfolio" },
];

const toForm = (user: UserDto) => ({
  firstName: user.firstName ?? "",
  lastName: user.lastName ?? "",
  dob: user.dob?.slice(0, 10) ?? "",
  avatar: user.avatar ?? null,
});

export default function ProfileComponent() {
  const userId = useSelector((state: RootState) => state.auth.user?.userId);
  const [user, setUser] = useState<UserDto | null>(null);
  const [form, setForm] = useState<ReturnType<typeof toForm> | null>(null);
  const [failed, setFailed] = useState(false);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { notify, toast } = useToast();

  const load = useCallback(async () => {
    if (!userId) return;
    setFailed(false);
    try {
      const { data } = await userApi.getById(userId);
      setUser(data);
      setForm(toForm(data));
    } catch {
      setFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!user || !form)
    return (
      <div className="ad-scope ad-profile">
        <section className="ad-card">
          {failed ? (
            <ErrorState
              text="Could not load your account"
              onRetry={() => void load()}
            />
          ) : (
            <SkeletonRows />
          )}
        </section>
      </div>
    );

  const change = (next: Partial<typeof form>) =>
    setForm((current) => current && { ...current, ...next });
  const changed = JSON.stringify(form) !== JSON.stringify(toForm(user));
  const errors = {
    firstName: form.firstName.trim() ? "" : "Enter your first name",
    lastName: form.lastName.trim() ? "" : "Enter your last name",
    dob:
      form.dob && (form.dob > today() || form.dob < "1900-01-01")
        ? "Enter a valid date of birth"
        : "",
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setChecked(true);
    if (Object.values(errors).some(Boolean)) return;
    setSaving(true);
    try {
      await userApi.updateUser(user.id, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        dob: form.dob || null,
        avatar: form.avatar,
        isActive: user.isActive, // máy chủ ghi đè cả mục này nên phải gửi lại giá trị cũ
      });
      notify("Your account was updated");
      setChecked(false);
      await load();
    } catch (error) {
      notify(readError(error, "Could not save your changes"), "danger");
    } finally {
      setSaving(false);
    }
  };

  const name = (key: "firstName" | "lastName", label: string) => (
    <Field label={label} required error={checked ? errors[key] : ""}>
      {(id) => (
        <input
          id={id}
          className="ad-input"
          maxLength={MAX_NAME}
          aria-invalid={checked && Boolean(errors[key])}
          value={form[key]}
          onChange={(event) => change({ [key]: event.target.value })}
        />
      )}
    </Field>
  );

  const facts = [
    { label: "Username", value: user.userName },
    { label: "Email", value: user.email },
    {
      label: "Email status",
      value: user.emailConfirmed ? (
        <Badge tone="success">Verified</Badge>
      ) : (
        <Badge tone="warning">Not verified</Badge>
      ),
    },
    { label: "Joined", value: formatDateTime(user.dateCreated) },
    { label: "Last sign-in", value: formatDateTime(user.lastLoginDate) },
  ];

  return (
    <div className="ad-scope ad-page ad-profile">
      <PageHeader
        title="My account"
        description="Your name and photo appear next to your posts and comments."
      />
      <div className="ad-profile-cols">
        <div className="ad-page">
          <section className="ad-card">
            <div className="ad-card-head">
              <h2>Personal details</h2>
            </div>
            <form
              className="ad-card-body ad-form"
              noValidate
              onSubmit={(event) => void submit(event)}
            >
              <AvatarField
                name={`${form.firstName} ${form.lastName}`}
                value={form.avatar}
                onBusy={setUploading}
                onChange={(avatar) => change({ avatar })}
              />
              <div className="ad-form ad-form-2">
                {name("firstName", "First name")}
                {name("lastName", "Last name")}
                <Field
                  label="Date of birth"
                  hint="Optional."
                  error={checked ? errors.dob : ""}
                >
                  {(id) => (
                    <input
                      id={id}
                      type="date"
                      className="ad-input"
                      min="1900-01-01"
                      max={today()}
                      aria-invalid={checked && Boolean(errors.dob)}
                      value={form.dob}
                      onChange={(event) => change({ dob: event.target.value })}
                    />
                  )}
                </Field>
              </div>
              <div
                className="ad-actions"
                style={{ justifyContent: "flex-end" }}
              >
                <Button
                  disabled={!changed || saving}
                  onClick={() => {
                    setForm(toForm(user));
                    setChecked(false);
                  }}
                >
                  Undo changes
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={saving}
                  disabled={!changed || uploading}
                >
                  {saving ? "Saving..." : "Save changes"}
                </Button>
              </div>
            </form>
          </section>

          <section className="ad-card">
            <div className="ad-card-head">
              <h2>Your content</h2>
            </div>
            <div className="ad-card-body ad-profile-links">
              {CONTENT.map(({ to, label }) => (
                <Link key={to} to={to} className="ad-btn">
                  {label}
                </Link>
              ))}
              <SoonButton feature="my-posts">Posts</SoonButton>
              <SoonButton feature="media">Media</SoonButton>
              <SoonButton feature="profile-privacy">Public profile</SoonButton>
            </div>
          </section>

          <section className="ad-card">
            <div className="ad-card-head">
              <h2>People</h2>
            </div>
            <div className="ad-card-body">
              <FollowLists userId={user.id} />
            </div>
          </section>
        </div>

        <section className="ad-card">
          <div className="ad-card-head">
            <h2>Account</h2>
          </div>
          <dl className="ad-card-body ad-profile-facts">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <SoonShelf place="profile" />
      {toast}
    </div>
  );
}
