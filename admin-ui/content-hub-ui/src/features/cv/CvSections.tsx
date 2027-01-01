import { useState } from "react";
import {
  BsArrowDown,
  BsArrowUp,
  BsEye,
  BsEyeSlash,
  BsGripVertical,
  BsPlusLg,
  BsTrash,
} from "react-icons/bs";
import Button, { IconButton } from "../../components/admin/Button";
import Field from "../../components/admin/Field";
import { moveItem } from "../../services/list";
import {
  newItem,
  sectionInfo,
  type Cv,
  type CvItem,
  type CvSection,
  type SectionKey,
} from "./cvStore";

interface Props {
  cv: Cv;
  onChange: (part: Partial<Cv>) => void;
  onRemoved: (undo: () => void) => void;
}

/** Các phần của CV: sửa, thêm, xóa, ẩn và đổi thứ tự. */
export default function CvSections({ cv, onChange, onRemoved }: Props) {
  const [dragged, setDragged] = useState<number | null>(null);
  const [opened, setOpened] = useState<SectionKey | null>("summary");

  const setSection = (key: SectionKey, part: Partial<CvSection>) =>
    onChange({
      sections: cv.sections.map((section) =>
        section.key === key ? { ...section, ...part } : section,
      ),
    });

  const drop = (to: number) => {
    if (dragged === null || dragged === to) return;
    const rest = cv.sections.filter((_, index) => index !== dragged);
    onChange({
      sections: [...rest.slice(0, to), cv.sections[dragged], ...rest.slice(to)],
    });
  };

  return (
    <div className="cb-sections">
      {cv.sections.map((section, index) => {
        const info = sectionInfo(section.key);
        const open = opened === section.key;
        const count = section.items.length;
        const setItem = (id: string, part: Partial<CvItem>) =>
          setSection(section.key, {
            items: section.items.map((item) =>
              item.id === id ? { ...item, ...part } : item,
            ),
          });
        return (
          <section
            key={section.key}
            data-hidden={section.hidden || undefined}
            data-dragged={dragged === index || undefined}
            onDragOver={(event) => dragged !== null && event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              drop(index);
            }}
          >
            <header>
              <span
                draggable
                aria-hidden
                title="Kéo để đổi thứ tự"
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", section.key);
                  setDragged(index);
                }}
                onDragEnd={() => setDragged(null)}
              >
                <BsGripVertical />
              </span>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpened(open ? null : section.key)}
              >
                {info.vi}
                {count > 0 && <small>{count}</small>}
              </button>
              <IconButton
                label={`Đưa ${info.vi} lên`}
                disabled={index === 0}
                onClick={() =>
                  onChange({ sections: moveItem(cv.sections, index, -1) })
                }
              >
                <BsArrowUp />
              </IconButton>
              <IconButton
                label={`Đưa ${info.vi} xuống`}
                disabled={index === cv.sections.length - 1}
                onClick={() =>
                  onChange({ sections: moveItem(cv.sections, index, 1) })
                }
              >
                <BsArrowDown />
              </IconButton>
              <IconButton
                label={`${section.hidden ? "Hiện" : "Ẩn"} ${info.vi}`}
                onClick={() =>
                  setSection(section.key, { hidden: !section.hidden })
                }
              >
                {section.hidden ? <BsEyeSlash /> : <BsEye />}
              </IconButton>
            </header>

            {open && section.key === "summary" && (
              <Field
                label="Vài câu về bạn"
                hint="Nói bạn làm gì giỏi và đang tìm việc gì."
              >
                {(id) => (
                  <textarea
                    id={id}
                    className="ad-input"
                    rows={5}
                    value={cv.summary}
                    onChange={(event) =>
                      onChange({ summary: event.target.value })
                    }
                  />
                )}
              </Field>
            )}

            {open && info.fields && (
              <>
                {section.items.map((item, at) => (
                  <fieldset key={item.id}>
                    <legend className="visually-hidden">
                      {item.title || `${info.vi} ${at + 1}`}
                    </legend>
                    {(["title", "subtitle"] as const).map((name, field) => (
                      <Field key={name} label={info.fields![field]}>
                        {(id) => (
                          <input
                            id={id}
                            className="ad-input"
                            value={item[name]}
                            onChange={(event) =>
                              setItem(item.id, { [name]: event.target.value })
                            }
                          />
                        )}
                      </Field>
                    ))}
                    {info.time && (
                      <Field
                        label={info.time === "single" ? "Tháng" : "Từ tháng"}
                      >
                        {(id) => (
                          <input
                            id={id}
                            type="month"
                            className="ad-input"
                            max={item.to || undefined}
                            value={item.from}
                            onChange={(event) =>
                              setItem(item.id, { from: event.target.value })
                            }
                          />
                        )}
                      </Field>
                    )}
                    {info.time === "range" && (
                      <Field
                        label="Đến tháng"
                        error={
                          item.from && item.to && item.to < item.from
                            ? "Tháng kết thúc đang trước tháng bắt đầu"
                            : undefined
                        }
                        hint="Để trống nếu vẫn đang tiếp tục."
                      >
                        {(id) => (
                          <input
                            id={id}
                            type="month"
                            className="ad-input"
                            min={item.from || undefined}
                            value={item.to}
                            onChange={(event) =>
                              setItem(item.id, { to: event.target.value })
                            }
                          />
                        )}
                      </Field>
                    )}
                    {info.text && (
                      <div className="is-wide">
                        <Field
                          label="Mô tả"
                          hint="Đặt dấu - ở đầu mỗi dòng để thành danh sách."
                        >
                          {(id) => (
                            <textarea
                              id={id}
                              className="ad-input"
                              rows={4}
                              value={item.text}
                              onChange={(event) =>
                                setItem(item.id, { text: event.target.value })
                              }
                            />
                          )}
                        </Field>
                      </div>
                    )}
                    <div className="is-wide me-row">
                      <IconButton
                        label="Đưa mục này lên"
                        disabled={at === 0}
                        onClick={() =>
                          setSection(section.key, {
                            items: moveItem(section.items, at, -1),
                          })
                        }
                      >
                        <BsArrowUp />
                      </IconButton>
                      <IconButton
                        label="Đưa mục này xuống"
                        disabled={at === count - 1}
                        onClick={() =>
                          setSection(section.key, {
                            items: moveItem(section.items, at, 1),
                          })
                        }
                      >
                        <BsArrowDown />
                      </IconButton>
                      <IconButton
                        label={`Xóa ${item.title || "mục này"}`}
                        tone="danger"
                        onClick={() => {
                          const before = cv.sections;
                          setSection(section.key, {
                            items: section.items.filter(
                              ({ id }) => id !== item.id,
                            ),
                          });
                          onRemoved(() => onChange({ sections: before }));
                        }}
                      >
                        <BsTrash />
                      </IconButton>
                    </div>
                  </fieldset>
                ))}
                <Button
                  icon={<BsPlusLg aria-hidden />}
                  onClick={() =>
                    setSection(section.key, {
                      items: [...section.items, newItem()],
                    })
                  }
                >
                  Thêm {info.vi.toLowerCase()}
                </Button>
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
