import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  BsBoxArrowRight,
  BsClockHistory,
  BsFileEarmarkText,
  BsKeyboard,
  BsLayoutSidebar,
  BsSearch,
} from "react-icons/bs";
import { postApi, type PostResponse } from "../../../api/content/post.api";
import {
  canSee,
  FEATURES,
  GROUPS,
  matchesText,
  type Feature,
  type Role,
} from "../../../config/features";
import { useLocalStore } from "../../../services/localStore";
import { recentStore } from "../../../services/shellStore";
import SoonBadge from "../../ui/SoonBadge";
import { buildSections, type Command } from "./commands";
import { THEMES, type ThemeControl } from "./themes";

interface Props extends ThemeControl {
  roles: Role[];
  onToggleSidebar: () => void;
  onShortcuts: () => void;
  onLogout: () => void;
  onClose: () => void;
}

const MIN_QUERY = 2;
const WAIT = 300;
const MAX_POSTS = 6;

type Search = { query: string; posts: PostResponse[]; failed: boolean };

export default function CommandPalette({
  roles,
  onTheme,
  onToggleSidebar,
  onShortcuts,
  onLogout,
  onClose,
}: Props) {
  const navigate = useNavigate();
  const listId = useId();
  const recent = useLocalStore(recentStore);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [search, setSearch] = useState<Search | null>(null);
  const text = query.trim();
  const signedIn = !roles.includes("guest");
  const canSearch = signedIn && text.length >= MIN_QUERY;

  useEffect(() => {
    if (!canSearch) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { data } = await postApi.getPost(text, "", 1, MAX_POSTS, false);
        if (!cancelled)
          setSearch({
            query: text,
            posts: (data.results?.flat() ?? []).slice(0, MAX_POSTS),
            failed: false,
          });
      } catch {
        if (!cancelled) setSearch({ query: text, posts: [], failed: true });
      }
    }, WAIT);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [canSearch, text]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    return () => previous?.focus();
  }, []);

  const toPage = (feature: Feature): Command => ({
    id: `page-${feature.key}`,
    label: feature.label,
    hint: GROUPS[feature.group],
    icon: <feature.icon aria-hidden />,
    soon: feature.status === "soon",
    run: () => navigate(feature.route ?? "/"),
  });

  const pages = FEATURES.filter(
    (feature) => feature.route && canSee(feature, roles),
  );
  const result = canSearch && search?.query === text ? search : null;

  const sections = buildSections([
    {
      title: "Mở gần đây",
      items: text
        ? []
        : recent.flatMap((key) => {
            const feature = pages.find((page) => page.key === key);
            return feature
              ? [
                  {
                    ...toPage(feature),
                    id: `recent-${key}`,
                    icon: <BsClockHistory aria-hidden />,
                  },
                ]
              : [];
          }),
    },
    {
      title: "Trang",
      items: pages
        .filter(({ label, description }) =>
          matchesText(`${label} ${description}`, text),
        )
        .map(toPage),
    },
    {
      title: "Bài viết",
      items: (result?.posts ?? []).map((post) => ({
        id: `post-${post.id}`,
        label: post.name,
        hint: post.authorName,
        icon: <BsFileEarmarkText aria-hidden />,
        run: () => navigate(`/posts/${post.slug}-${post.id}`),
      })),
    },
    {
      title: "Lệnh",
      items: [
        ...THEMES.map(({ value, label, icon }) => ({
          id: `theme-${value}`,
          label: `Chuyển sang: ${label}`,
          icon,
          run: () => onTheme(value),
        })),
        {
          id: "shortcuts",
          label: "Xem phím tắt",
          icon: <BsKeyboard aria-hidden />,
          run: onShortcuts,
        },
        ...(signedIn
          ? [
              {
                id: "sidebar",
                label: "Mở hoặc thu gọn menu trái",
                icon: <BsLayoutSidebar aria-hidden />,
                run: onToggleSidebar,
              },
              {
                id: "logout",
                label: "Đăng xuất",
                icon: <BsBoxArrowRight aria-hidden />,
                run: onLogout,
              },
            ]
          : []),
      ].filter(({ label }) => matchesText(label, text)),
    },
  ]);
  const commands = sections.flatMap(({ items }) => items);
  const selected = Math.min(active, commands.length - 1);

  const run = (command: Command | undefined) => {
    if (!command) return;
    onClose();
    command.run();
  };

  const move = (next: number) => {
    setActive(next);
    document
      .getElementById(`${listId}-${next}`)
      ?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = commands.length - 1;
    if (event.key === "Escape") onClose();
    else if (event.key === "ArrowDown")
      move(selected >= last ? 0 : selected + 1);
    else if (event.key === "ArrowUp") move(selected <= 0 ? last : selected - 1);
    else if (event.key === "Enter" && !event.nativeEvent.isComposing)
      run(commands[selected]);
    // Chỉ có một ô nhập, giữ con trỏ ở lại trong hộp
    else if (event.key !== "Tab") return;
    event.preventDefault();
  };

  const status = !canSearch
    ? ""
    : result?.failed
      ? "Không tìm được bài viết. Kiểm tra kết nối rồi gõ lại."
      : !result
        ? "Đang tìm bài viết..."
        : "";

  return createPortal(
    <div
      className="ad-overlay ux-palette-wrap"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className="ux-palette"
        role="dialog"
        aria-modal="true"
        aria-label="Tìm nhanh"
        onKeyDown={onKeyDown}
      >
        <div className="ux-palette-head">
          <BsSearch aria-hidden />
          <input
            autoFocus
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-activedescendant={
              commands.length > 0 ? `${listId}-${selected}` : undefined
            }
            aria-label="Tìm trang, bài viết hoặc lệnh"
            placeholder={
              signedIn ? "Tìm trang, bài viết hoặc lệnh" : "Tìm trang hoặc lệnh"
            }
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
          />
          <button type="button" tabIndex={-1} onClick={onClose}>
            Esc
          </button>
        </div>

        <div id={listId} className="ux-palette-list" role="listbox">
          {sections.map(({ title, items, start }) => (
            <div key={title} role="group" aria-label={title}>
              <h3>{title}</h3>
              {items.map((command, index) => (
                <div
                  key={command.id}
                  id={`${listId}-${start + index}`}
                  role="option"
                  aria-selected={start + index === selected}
                  onMouseMove={() => setActive(start + index)}
                  onClick={() => run(command)}
                >
                  {command.icon}
                  <span>{command.label}</span>
                  {command.soon && <SoonBadge />}
                  {command.hint && <small>{command.hint}</small>}
                </div>
              ))}
            </div>
          ))}
        </div>
        <p className="ux-palette-foot" role="status">
          {status ||
            (commands.length === 0
              ? `Không có kết quả cho "${text}"`
              : "Dùng phím mũi tên để chọn, Enter để mở")}
        </p>
      </div>
    </div>,
    document.body,
  );
}
