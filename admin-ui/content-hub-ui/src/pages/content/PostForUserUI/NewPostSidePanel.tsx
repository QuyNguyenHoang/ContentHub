import { useState, type KeyboardEvent, type ReactNode } from "react";
import {
  BsCheck2Circle,
  BsChatLeftText,
  BsCircle,
  BsClockHistory,
  BsEnvelope,
  BsGlobe2,
  BsLock,
  BsPeople,
  BsPin,
  BsSpellcheck,
  BsStars,
  BsTextParagraph,
  BsTranslate,
} from "react-icons/bs";
import ComingSoon from "./ComingSoon";
import "./NewPostSidePanel.css";

/** Đổi thành true khi chức năng tương ứng đã được nối API. */
const READY = {
  category: false,
  ai: false,
  seo: false,
  visibility: false,
  interaction: false,
  paid: false,
  coAuthors: false,
  history: false,
};

const SEO_TITLE_LENGTH = 60;
const SEO_DESCRIPTION_LENGTH = 155;
const MIN_WORDS = 100;

const tabs = [
  { id: "details", label: "Details" },
  { id: "seo", label: "SEO" },
  { id: "settings", label: "Settings" },
] as const;

type TabId = (typeof tabs)[number]["id"];

const aiActions = [
  { icon: <BsStars />, label: "Suggest a title" },
  { icon: <BsTextParagraph />, label: "Write a description" },
  { icon: <BsSpellcheck />, label: "Check spelling" },
  { icon: <BsTranslate />, label: "Translate" },
];

const visibilities = [
  {
    id: "public",
    icon: <BsGlobe2 />,
    label: "Everyone",
    detail: "Shown in lists and search",
  },
  {
    id: "followers",
    icon: <BsPeople />,
    label: "Followers",
    detail: "Only people who follow you",
  },
  {
    id: "private",
    icon: <BsLock />,
    label: "Only me",
    detail: "Hidden from everyone else",
  },
];

const switches = [
  { id: "comments", icon: <BsChatLeftText />, label: "Allow comments" },
  { id: "pin", icon: <BsPin />, label: "Pin to my profile" },
  { id: "notify", icon: <BsEnvelope />, label: "Notify my followers" },
];

const shorten = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;

export interface OutlineItem {
  level: number;
  text: string;
}

interface Props {
  title: string;
  description: string;
  words: number;
  hasCover: boolean;
  tagCount: number;
  outline: OutlineItem[];
  /** Mô tả và thẻ: phần đang hoạt động, do trang NewPost quản lý. */
  children: ReactNode;
}

export default function NewPostSidePanel({
  title,
  description,
  words,
  hasCover,
  tagCount,
  outline,
  children,
}: Props) {
  const [tab, setTab] = useState<TabId>("details");

  const checks = [
    { label: "Add a title", done: title.trim() !== "" },
    { label: "Add a cover image", done: hasCover },
    { label: "Write a description", done: description.trim() !== "" },
    { label: "Choose at least one tag", done: tagCount > 0 },
    { label: `Write ${MIN_WORDS} words or more`, done: words >= MIN_WORDS },
  ];
  const doneCount = checks.filter((check) => check.done).length;

  const handleTabKey = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = tabs.findIndex((item) => item.id === tab);
    const next = tabs[(index + step + tabs.length) % tabs.length].id;
    setTab(next);
    document.getElementById(`side-tab-${next}`)?.focus();
  };

  const panelProps = (id: TabId) => ({
    id: `side-panel-${id}`,
    role: "tabpanel",
    "aria-labelledby": `side-tab-${id}`,
    className: "side-panel",
    // Ẩn chứ không gỡ ra, để nội dung đang nhập không bị mất khi đổi tab
    hidden: tab !== id,
  });

  return (
    <aside className="new-post-side" aria-label="Post options">
      <div className="side-tabs" role="tablist" onKeyDown={handleTabKey}>
        {tabs.map((item) => (
          <button
            type="button"
            role="tab"
            key={item.id}
            id={`side-tab-${item.id}`}
            aria-controls={`side-panel-${item.id}`}
            aria-selected={tab === item.id}
            tabIndex={tab === item.id ? 0 : -1}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ---------- Details ---------- */}
      <div {...panelProps("details")}>
        {children}

        <ComingSoon title="Category" ready={READY.category}>
          <select className="form-select" aria-label="Category">
            <option>Choose a category</option>
          </select>
        </ComingSoon>

        <ComingSoon
          title="Writing assistant"
          description="Get help from AI while you write."
          ready={READY.ai}
        >
          <div className="side-ai">
            {aiActions.map((action) => (
              <button type="button" key={action.label}>
                {action.icon}
                {action.label}
              </button>
            ))}
          </div>
        </ComingSoon>

        <section aria-labelledby="side-checks">
          <div className="side-heading">
            <h2 id="side-checks">Before you publish</h2>
            <span>
              {doneCount} of {checks.length}
            </span>
          </div>
          <div className="side-meter" aria-hidden="true">
            <span style={{ width: `${(doneCount / checks.length) * 100}%` }} />
          </div>
          <ul className="side-checks">
            {checks.map((check) => (
              <li key={check.label} className={check.done ? "is-done" : ""}>
                {check.done ? (
                  <BsCheck2Circle aria-hidden="true" />
                ) : (
                  <BsCircle aria-hidden="true" />
                )}
                {check.label}
                {check.done && <span className="visually-hidden">Done</span>}
              </li>
            ))}
          </ul>
        </section>

        {outline.length > 0 && (
          <section aria-labelledby="side-outline">
            <div className="side-heading">
              <h2 id="side-outline">Outline</h2>
            </div>
            <ol className="side-outline">
              {outline.map((item, index) => (
                <li key={index} data-level={item.level}>
                  {item.text}
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      {/* ---------- SEO ---------- */}
      <div {...panelProps("seo")}>
        <section aria-labelledby="side-search">
          <div className="side-heading">
            <h2 id="side-search">Search preview</h2>
          </div>
          <div className="side-result">
            <span>{window.location.host} › posts</span>
            <strong>
              {shorten(title.trim(), SEO_TITLE_LENGTH) || "Your post title"}
            </strong>
            <p>
              {shorten(description.trim(), SEO_DESCRIPTION_LENGTH) ||
                "Your description appears here."}
            </p>
          </div>
          <small>
            An example. Search engines may show something different.
          </small>
        </section>

        <ComingSoon
          title="Search details"
          description="Leave empty to use the title and description of the post."
          ready={READY.seo}
        >
          <div className="side-fields">
            <label>
              Search title
              <input
                type="text"
                className="form-control"
                maxLength={SEO_TITLE_LENGTH}
              />
            </label>
            <label>
              Search description
              <textarea
                className="form-control"
                rows={3}
                maxLength={SEO_DESCRIPTION_LENGTH}
              />
            </label>
            <label>
              Keywords
              <input
                type="text"
                className="form-control"
                placeholder="postgresql, index, performance"
              />
            </label>
            <label>
              Post address
              <span className="input-group">
                <span className="input-group-text">/posts/</span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="post-title"
                />
              </span>
            </label>
          </div>
        </ComingSoon>
      </div>

      {/* ---------- Settings ---------- */}
      <div {...panelProps("settings")}>
        <ComingSoon title="Who can read this" ready={READY.visibility}>
          <div className="side-choices">
            {visibilities.map((item) => (
              <label key={item.id}>
                {item.icon}
                <span>
                  <strong>{item.label}</strong>
                  <small>{item.detail}</small>
                </span>
                <input
                  type="radio"
                  name="visibility"
                  value={item.id}
                  className="form-check-input"
                  defaultChecked={item.id === "public"}
                />
              </label>
            ))}
          </div>
        </ComingSoon>

        <ComingSoon title="Interaction" ready={READY.interaction}>
          <div className="side-switches">
            {switches.map((item) => (
              <label key={item.id} className="form-switch">
                {item.icon}
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  role="switch"
                  className="form-check-input"
                  defaultChecked={item.id === "comments"}
                />
              </label>
            ))}
          </div>
        </ComingSoon>

        <ComingSoon
          title="Paid post"
          description="Readers pay once to open the full post."
          ready={READY.paid}
        >
          <div className="input-group">
            <input
              type="number"
              min={0}
              step={1000}
              className="form-control"
              aria-label="Price"
              placeholder="0"
            />
            <span className="input-group-text">VND</span>
          </div>
        </ComingSoon>

        <ComingSoon
          title="Co-authors"
          description="Invite others to write and edit with you."
          ready={READY.coAuthors}
        >
          <div className="input-group">
            <input
              type="email"
              className="form-control"
              aria-label="Co-author email"
              placeholder="name@example.com"
            />
            <button type="button" className="btn btn-light">
              Invite
            </button>
          </div>
        </ComingSoon>

        <ComingSoon title="Version history" ready={READY.history}>
          <p className="side-empty">
            <BsClockHistory aria-hidden="true" />
            Earlier versions of this post will be listed here.
          </p>
        </ComingSoon>
      </div>

      <small className="new-post-note">
        An admin reviews your post before it goes live.
      </small>
    </aside>
  );
}
