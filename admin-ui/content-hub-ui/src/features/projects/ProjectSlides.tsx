import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { BsChevronLeft, BsChevronRight, BsXLg } from "react-icons/bs";
import { IconButton } from "../../components/admin/Button";
import { readLink } from "../cv/cvStore";
import { STORY, STORY_KEYS, type Project } from "./projectStore";

/** Trình chiếu một dự án: mỗi phần đã viết là một trang. */
export default function ProjectSlides({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const image = readLink(project.imageUrl);

  const slides: { title: string; body: ReactNode }[] = [
    {
      title: project.name,
      body: (
        <>
          <p>{project.role || project.description}</p>
          <small>{project.tech.join(", ")}</small>
        </>
      ),
    },
    ...(image
      ? [
          {
            title: "Sản phẩm",
            body: <img src={image.href} alt={`Ảnh của ${project.name}`} />,
          },
        ]
      : []),
    ...STORY_KEYS.filter((key) => project[key].trim()).map((key) => ({
      title: STORY[key].label,
      body: <p>{project[key]}</p>,
    })),
  ];
  const go = (step: number) =>
    setAt((current) =>
      Math.min(slides.length - 1, Math.max(0, current + step)),
    );

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") onClose();
    else if (["ArrowRight", "PageDown"].includes(event.key)) go(1);
    else if (["ArrowLeft", "PageUp"].includes(event.key)) go(-1);
    else if (event.key === " " && !(event.target as Element).closest("button"))
      go(1);
    else return;
    event.preventDefault();
  });
  const onLeave = useEffectEvent(() => {
    if (!document.fullscreenElement) onClose();
  });

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const element = box.current;
    element?.focus();
    // Không mở được toàn màn hình thì vẫn phủ kín cửa sổ
    element?.requestFullscreen?.().catch(() => undefined);
    const keydown = (event: KeyboardEvent) => onKey(event);
    const change = () => onLeave();
    document.addEventListener("keydown", keydown);
    document.addEventListener("fullscreenchange", change);
    return () => {
      document.removeEventListener("keydown", keydown);
      document.removeEventListener("fullscreenchange", change);
      if (document.fullscreenElement) void document.exitFullscreen();
      previous?.focus();
    };
  }, []);

  return createPortal(
    <div
      ref={box}
      className="pr-slides"
      role="dialog"
      aria-modal="true"
      aria-label={`Trình chiếu ${project.name}`}
      tabIndex={-1}
    >
      <section key={at} aria-live="polite" data-first={at === 0 || undefined}>
        <h2>{slides[at].title}</h2>
        {slides[at].body}
      </section>
      <footer>
        <span>
          {at + 1} / {slides.length}
        </span>
        <IconButton
          label="Trang trước"
          disabled={at === 0}
          onClick={() => go(-1)}
        >
          <BsChevronLeft />
        </IconButton>
        <IconButton
          label="Trang sau"
          disabled={at === slides.length - 1}
          onClick={() => go(1)}
        >
          <BsChevronRight />
        </IconButton>
        <IconButton label="Đóng trình chiếu" onClick={onClose}>
          <BsXLg />
        </IconButton>
      </footer>
    </div>,
    document.body,
  );
}
