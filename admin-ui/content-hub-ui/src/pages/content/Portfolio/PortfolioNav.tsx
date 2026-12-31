import { useEffect, useRef, useState } from "react";
import {
  BsBriefcase,
  BsFileEarmarkText,
  BsKanban,
  BsMortarboard,
  BsPerson,
  BsStars,
  BsTelephone,
} from "react-icons/bs";

const SECTIONS = [
  { id: "cv", label: "CV files", icon: BsFileEarmarkText },
  { id: "profile", label: "Profile", icon: BsPerson },
  { id: "contact", label: "Contact", icon: BsTelephone },
  { id: "experience", label: "Experience", icon: BsBriefcase },
  { id: "projects", label: "Projects", icon: BsKanban },
  { id: "education", label: "Education", icon: BsMortarboard },
  { id: "skills", label: "Skills", icon: BsStars },
];

interface Props {
  /** Số mục đang có trong từng phần, phần không đếm được thì bỏ qua. */
  counts: Record<string, number>;
  /** Các phần đang có ô nhập sai. */
  invalid: Set<string>;
  onSelect: (id: string) => void;
}

/** Mục lục: cột dọc trên máy tính, dải ngang bám đầu màn hình trên điện thoại. */
export default function PortfolioNav({ counts, invalid, onSelect }: Props) {
  const [active, setActive] = useState("cv");
  const listRef = useRef<HTMLUListElement>(null);

  // Phần nào nằm ở khoảng 1/4 phía trên màn hình thì được tô sáng
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-25% 0px -74% 0px" },
    );
    SECTIONS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  // Trên điện thoại, cuộn ngang để mục đang sáng luôn nhìn thấy
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !item) return;
    list.scrollTo({
      left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2,
    });
  }, [active]);

  return (
    <nav className="pf-card pf-nav" aria-label="Portfolio sections">
      <ul ref={listRef}>
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <li key={id}>
            <button
              type="button"
              aria-current={active === id ? "true" : undefined}
              onClick={() => onSelect(id)}
            >
              <Icon aria-hidden="true" />
              {label}
              {invalid.has(id) ? (
                <span className="is-invalid-count">Fix</span>
              ) : (
                counts[id] > 0 && <span>{counts[id]}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
