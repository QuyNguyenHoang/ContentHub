import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BsEnvelope,
  BsBriefcase,
  BsExclamationTriangle,
  BsGeoAlt,
  BsGithub,
  BsGlobe,
  BsKanban,
  BsLinkedin,
  BsMortarboard,
  BsTelephone,
} from "react-icons/bs";
import { useBlocker } from "react-router-dom";
import { isAxiosError } from "axios";
import {
  portfolioApi,
  type PortfolioCv as Cv,
} from "../../../api/content/portfolio.api";
import Toast from "../../../components/common/Toast";
import PortfolioConfirm from "./PortfolioConfirm";
import PortfolioCv from "./PortfolioCv";
import PortfolioDialog from "./PortfolioDialog";
import PortfolioEntries from "./PortfolioEntries";
import PortfolioField from "./PortfolioField";
import PortfolioHeader from "./PortfolioHeader";
import PortfolioNav from "./PortfolioNav";
import PortfolioPreview from "./PortfolioPreview";
import PortfolioProgress from "./PortfolioProgress";
import PortfolioSkeleton from "./PortfolioSkeleton";
import PortfolioSkills from "./PortfolioSkills";
import {
  completeLinks,
  completeUrl,
  emptyForm,
  formatDuration,
  formatPeriod,
  getChecks,
  LIMITS,
  newEducation,
  newExperience,
  newProject,
  readMessage,
  readServerErrors,
  sameContent,
  splitTags,
  toForm,
  toRequest,
  validate,
  type FormErrors,
  type PortfolioForm,
} from "./portfolioForm";
import "./Portfolio.css";

const LINKS = [
  {
    name: "website",
    label: "Website",
    icon: BsGlobe,
    placeholder: "https://example.com",
  },
  {
    name: "githubUrl",
    label: "GitHub",
    icon: BsGithub,
    placeholder: "https://github.com/your-name",
  },
  {
    name: "linkedinUrl",
    label: "LinkedIn",
    icon: BsLinkedin,
    placeholder: "https://linkedin.com/in/your-name",
  },
] as const;

/** Phần nào trên trang chứa ô nhập này, ví dụ "experiences[0].company". */
const sectionOf = (path: string) => {
  const name = path.split(/[[.]/)[0];
  if (name === "experiences") return "experience";
  if (name === "educations") return "education";
  if (name === "projects" || name === "skills") return name;
  return ["fullName", "headline", "summary"].includes(name)
    ? "profile"
    : "contact";
};

const goTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ block: "start" });

export default function Portfolio() {
  const [form, setForm] = useState<PortfolioForm | null>(null);
  const [saved, setSaved] = useState<PortfolioForm | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [cvs, setCvs] = useState<Cv[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loadError, setLoadError] = useState("");
  // Server chưa có API này: vẫn hiện trang, nhưng khóa phần lưu và upload
  const [unavailable, setUnavailable] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [toast, setToast] = useState({ id: 0, message: "", color: "success" });
  // id mới cho mỗi thông báo, để thông báo sau không dùng tiếp đồng hồ của cái trước
  const notify = useCallback(
    (message: string, color: "success" | "danger") =>
      setToast((current) => ({ id: current.id + 1, message, color })),
    [],
  );

  const load = useCallback(async () => {
    try {
      const { data } = await portfolioApi.get();
      const next = toForm(data);
      // Bấm "Try again" sau khi đã gõ thì giữ lại phần đã gõ
      setForm((current) =>
        current && !sameContent(current, emptyForm()) ? current : next,
      );
      setSaved(next);
      setAvatar(data.avatar);
      setCvs(data.cvs);
      setLoadError("");
      setUnavailable(false);
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        const empty = emptyForm();
        setForm((current) => current ?? empty);
        setSaved((current) => current ?? empty);
        setUnavailable(true);
        return;
      }
      setLoadError(readMessage(error, "Your portfolio could not be loaded."));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const dirty = useMemo(
    () => form !== null && saved !== null && !sameContent(form, saved),
    [form, saved],
  );

  // Hỏi lại khi chuyển sang trang khác, kể cả bằng nút Back
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && currentLocation.pathname !== nextLocation.pathname,
  );

  // Nhắc khi đóng tab lúc chưa lưu
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const closeToast = useCallback(
    () => setToast((current) => ({ ...current, message: "" })),
    [],
  );

  /** Sửa form. Lỗi của phần vừa sửa được xóa để không báo sai. */
  const update = (change: Partial<PortfolioForm>) => {
    setForm((current) => current && { ...current, ...change });
    setErrors((current) => {
      const names = Object.keys(change);
      const rest = Object.entries(current).filter(
        ([path]) => !names.includes(path.split(/[[.]/)[0]),
      );
      return Object.fromEntries(rest);
    });
  };

  /** Hiện lỗi và đưa con trỏ tới ô sai đầu tiên trên trang. */
  const showErrors = (next: FormErrors) => {
    setErrors(next);
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>(".pf-page .is-invalid")?.focus(),
    );
  };

  const save = async () => {
    if (!form || saving || unavailable) return;

    const sent = completeLinks(form);
    setForm(sent);

    const found = validate(sent);
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }

    try {
      setSaving(true);
      const { data } = await portfolioApi.save(toRequest(sent));
      const next = toForm(data);
      // Đã gõ thêm trong lúc chờ lưu thì giữ lại, phần đó vẫn là chưa lưu
      setForm((current) => (current === sent ? next : current));
      setSaved(next);
      setErrors({});
      notify("Portfolio saved", "success");
    } catch (error) {
      const serverErrors = readServerErrors(error);
      const invalid = Object.keys(serverErrors).length > 0;
      if (invalid) showErrors(serverErrors);
      notify(
        readMessage(
          error,
          invalid
            ? "Your changes were not saved. Check the marked fields."
            : "Your changes were not saved. Try again in a moment.",
        ),
        "danger",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!form && !loadError) return <PortfolioSkeleton />;

  if (!form) {
    return (
      <div className="pf-page">
        <div className="pf-header" />
        <div className="container pf-body">
          <div className="pf-card pf-load-error" role="alert">
            <BsExclamationTriangle aria-hidden="true" />
            <h1>Your portfolio did not load</h1>
            <p>{loadError}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setLoadError("");
                void load();
              }}
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const text = (name: keyof PortfolioForm & string) => ({
    path: name,
    value: form[name] as string,
    error: errors[name],
    onChange: (value: string) => update({ [name]: value }),
  });
  const checks = getChecks(form, cvs.length);
  const errorCount = Object.keys(errors).length;
  const counts = {
    cv: cvs.length,
    experience: form.experiences.length,
    projects: form.projects.length,
    education: form.educations.length,
    skills: form.skills.length,
  };

  return (
    <div className="pf-page">
      <PortfolioHeader
        form={form}
        avatar={avatar}
        mainCv={cvs.find((cv) => cv.isPrimary)?.fileName}
        onPreview={() => setPreviewing(true)}
      />

      <div className="container pf-body">
        <aside className="pf-aside">
          <PortfolioNav
            counts={counts}
            invalid={new Set(Object.keys(errors).map(sectionOf))}
            onSelect={goTo}
          />
          <PortfolioProgress checks={checks} onSelect={goTo} />
        </aside>

        <div className="pf-main">
          {unavailable && (
            <div className="pf-notice" role="status">
              <BsExclamationTriangle aria-hidden="true" />
              <p>
                <strong>Saving is not available yet</strong>
                You can look around and preview, but nothing here will be saved.
              </p>
              <button
                type="button"
                className="btn pf-soft"
                onClick={() => void load()}
              >
                Try again
              </button>
            </div>
          )}

          <PortfolioCv
            cvs={cvs}
            onChange={setCvs}
            notify={notify}
            disabled={unavailable}
          />

          <form
            id="portfolio-form"
            className="pf-form"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              void save();
            }}
          >
            <section
              id="profile"
              className="pf-card"
              aria-labelledby="profile-title"
            >
              <header className="pf-card-head">
                <div>
                  <h2 id="profile-title">Profile</h2>
                  <p>Who you are and what you do.</p>
                </div>
              </header>
              <div className="pf-fields">
                <PortfolioField
                  {...text("fullName")}
                  label="Full name"
                  autoComplete="name"
                  required
                />
                <PortfolioField
                  {...text("headline")}
                  label="Headline"
                  placeholder="Backend developer, .NET"
                />
                <PortfolioField
                  {...text("summary")}
                  label="Summary"
                  rows={5}
                  maxLength={2000}
                  hint={`${form.summary.length} / 2000 characters. Two or three short paragraphs are enough.`}
                  wide
                />
                <div className="form-check form-switch pf-switch pf-field-wide">
                  <input
                    id="openToWork"
                    type="checkbox"
                    role="switch"
                    className="form-check-input"
                    checked={form.openToWork}
                    onChange={(event) =>
                      update({ openToWork: event.target.checked })
                    }
                  />
                  <label htmlFor="openToWork" className="form-check-label">
                    I am open to work
                    <small>
                      Shows an “Open to work” label next to your name.
                    </small>
                  </label>
                </div>
              </div>
            </section>

            <section
              id="contact"
              className="pf-card"
              aria-labelledby="contact-title"
            >
              <header className="pf-card-head">
                <div>
                  <h2 id="contact-title">Contact</h2>
                  <p>How employers can reach you and see your work.</p>
                </div>
              </header>
              <div className="pf-fields">
                <PortfolioField
                  {...text("email")}
                  label="Email"
                  icon={BsEnvelope}
                  type="email"
                  autoComplete="email"
                  maxLength={256}
                />
                <PortfolioField
                  {...text("phone")}
                  label="Phone"
                  icon={BsTelephone}
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                />
                <PortfolioField
                  {...text("location")}
                  label="Location"
                  icon={BsGeoAlt}
                  placeholder="Ho Chi Minh City"
                />
                {LINKS.map(({ name, label, icon, placeholder }) => (
                  <PortfolioField
                    key={name}
                    {...text(name)}
                    label={label}
                    icon={icon}
                    type="url"
                    placeholder={placeholder}
                    maxLength={300}
                    onBlur={() => {
                      const url = completeUrl(form[name]);
                      if (url !== form[name]) update({ [name]: url });
                    }}
                  />
                ))}
              </div>
            </section>

            <PortfolioEntries
              id="experience"
              title="Experience"
              hint="Start with your current or latest job."
              addLabel="Add job"
              emptyIcon={BsBriefcase}
              emptyTitle="No jobs yet"
              emptyText="Internships and freelance work count too."
              name="experiences"
              items={form.experiences}
              max={LIMITS.experiences}
              errors={errors}
              create={newExperience}
              onChange={(experiences) => update({ experiences })}
              summary={(item) => ({
                title: item.position || "New job",
                detail: item.company,
                period: formatPeriod(item.startMonth, item.endMonth),
                duration: formatDuration(item.startMonth, item.endMonth),
                current: Boolean(item.startMonth) && !item.endMonth,
                text: item.description,
              })}
            >
              {(item, path, change) => (
                <>
                  <PortfolioField
                    path={`${path}.position`}
                    label="Job title"
                    value={item.position}
                    error={errors[`${path}.position`]}
                    onChange={(position) => change({ position })}
                    required
                  />
                  <PortfolioField
                    path={`${path}.company`}
                    label="Company"
                    value={item.company}
                    error={errors[`${path}.company`]}
                    onChange={(company) => change({ company })}
                    required
                  />
                  <PortfolioField
                    path={`${path}.startMonth`}
                    label="Start"
                    type="month"
                    placeholder="YYYY-MM"
                    value={item.startMonth}
                    error={errors[`${path}.startMonth`]}
                    onChange={(startMonth) => change({ startMonth })}
                    required
                  />
                  <PortfolioField
                    path={`${path}.endMonth`}
                    label="End"
                    type="month"
                    placeholder="YYYY-MM"
                    hint="Leave empty if you still work here"
                    value={item.endMonth}
                    error={errors[`${path}.endMonth`]}
                    onChange={(endMonth) => change({ endMonth })}
                  />
                  <PortfolioField
                    path={`${path}.description`}
                    label="What you did"
                    rows={4}
                    maxLength={2000}
                    value={item.description}
                    error={errors[`${path}.description`]}
                    onChange={(description) => change({ description })}
                    wide
                  />
                </>
              )}
            </PortfolioEntries>

            <PortfolioEntries
              id="projects"
              title="Projects"
              hint="Work you are proud of, with a link if you have one."
              addLabel="Add project"
              layout="cards"
              emptyIcon={BsKanban}
              emptyTitle="No projects yet"
              emptyText="Add one or two that show what you can do."
              name="projects"
              items={form.projects}
              max={LIMITS.projects}
              errors={errors}
              create={newProject}
              onChange={(projects) => update({ projects })}
              summary={(item) => ({
                title: item.name || "New project",
                detail: item.role,
                text: item.description,
                tags: splitTags(item.technologies),
                url: item.url,
              })}
            >
              {(item, path, change) => (
                <>
                  <PortfolioField
                    path={`${path}.name`}
                    label="Project name"
                    value={item.name}
                    error={errors[`${path}.name`]}
                    onChange={(name) => change({ name })}
                    required
                  />
                  <PortfolioField
                    path={`${path}.role`}
                    label="Your role"
                    value={item.role}
                    error={errors[`${path}.role`]}
                    onChange={(role) => change({ role })}
                  />
                  <PortfolioField
                    path={`${path}.url`}
                    label="Link"
                    type="url"
                    placeholder="https://example.com"
                    maxLength={300}
                    value={item.url}
                    error={errors[`${path}.url`]}
                    onChange={(url) => change({ url })}
                    onBlur={() => {
                      const url = completeUrl(item.url);
                      if (url !== item.url) change({ url });
                    }}
                  />
                  <PortfolioField
                    path={`${path}.technologies`}
                    label="Technologies"
                    placeholder="React, .NET, PostgreSQL"
                    maxLength={300}
                    value={item.technologies}
                    error={errors[`${path}.technologies`]}
                    onChange={(technologies) => change({ technologies })}
                  />
                  <PortfolioField
                    path={`${path}.description`}
                    label="Description"
                    rows={4}
                    maxLength={2000}
                    value={item.description}
                    error={errors[`${path}.description`]}
                    onChange={(description) => change({ description })}
                    wide
                  />
                </>
              )}
            </PortfolioEntries>

            <PortfolioEntries
              id="education"
              title="Education"
              hint="Schools, courses and certificates."
              addLabel="Add school"
              emptyIcon={BsMortarboard}
              emptyTitle="No schools yet"
              emptyText="Start with your latest school or course."
              name="educations"
              items={form.educations}
              max={LIMITS.educations}
              errors={errors}
              create={newEducation}
              onChange={(educations) => update({ educations })}
              summary={(item) => ({
                title: item.school || "New school",
                detail: item.degree,
                period: formatPeriod(item.startMonth, item.endMonth),
                duration: formatDuration(item.startMonth, item.endMonth),
                current: Boolean(item.startMonth) && !item.endMonth,
                text: item.description,
              })}
            >
              {(item, path, change) => (
                <>
                  <PortfolioField
                    path={`${path}.school`}
                    label="School"
                    value={item.school}
                    error={errors[`${path}.school`]}
                    onChange={(school) => change({ school })}
                    required
                  />
                  <PortfolioField
                    path={`${path}.degree`}
                    label="Degree or course"
                    value={item.degree}
                    error={errors[`${path}.degree`]}
                    onChange={(degree) => change({ degree })}
                  />
                  <PortfolioField
                    path={`${path}.startMonth`}
                    label="Start"
                    type="month"
                    placeholder="YYYY-MM"
                    value={item.startMonth}
                    error={errors[`${path}.startMonth`]}
                    onChange={(startMonth) => change({ startMonth })}
                    required
                  />
                  <PortfolioField
                    path={`${path}.endMonth`}
                    label="End"
                    type="month"
                    placeholder="YYYY-MM"
                    hint="Leave empty if you still study here"
                    value={item.endMonth}
                    error={errors[`${path}.endMonth`]}
                    onChange={(endMonth) => change({ endMonth })}
                  />
                  <PortfolioField
                    path={`${path}.description`}
                    label="Notes"
                    rows={3}
                    maxLength={1000}
                    value={item.description}
                    error={errors[`${path}.description`]}
                    onChange={(description) => change({ description })}
                    wide
                  />
                </>
              )}
            </PortfolioEntries>

            <PortfolioSkills
              skills={form.skills}
              onChange={(skills) => update({ skills })}
            />
          </form>

          {(dirty || saving) && (
            <div className="pf-save" role="region" aria-label="Unsaved changes">
              <span
                className={errorCount > 0 ? "pf-error" : undefined}
                role="status"
              >
                {errorCount > 0
                  ? `${errorCount} ${errorCount === 1 ? "field needs" : "fields need"} fixing`
                  : unavailable
                    ? "Saving is not available yet"
                    : "You have unsaved changes"}
              </span>
              <button
                type="button"
                className="btn pf-soft"
                disabled={saving}
                onClick={() => setDiscarding(true)}
              >
                Discard
              </button>
              <button
                type="submit"
                form="portfolio-form"
                className="btn btn-primary"
                disabled={saving || unavailable}
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          )}
        </div>
      </div>

      {previewing && (
        <PortfolioDialog title="Preview" onClose={() => setPreviewing(false)}>
          <PortfolioPreview form={form} avatar={avatar} />
        </PortfolioDialog>
      )}

      {blocker.state === "blocked" ? (
        <PortfolioConfirm
          title="Leave without saving?"
          text="Your latest changes to this portfolio will be lost."
          confirmLabel="Leave"
          onConfirm={blocker.proceed}
          onCancel={blocker.reset}
        />
      ) : (
        discarding && (
          <PortfolioConfirm
            title="Discard changes?"
            text="The form goes back to the last saved version."
            confirmLabel="Discard"
            onConfirm={() => {
              setForm(saved);
              setErrors({});
              setDiscarding(false);
            }}
            onCancel={() => setDiscarding(false)}
          />
        )
      )}

      <Toast
        key={toast.id}
        showToast={Boolean(toast.message)}
        message={toast.message}
        alertColor={toast.color}
        onClose={closeToast}
      />
    </div>
  );
}
