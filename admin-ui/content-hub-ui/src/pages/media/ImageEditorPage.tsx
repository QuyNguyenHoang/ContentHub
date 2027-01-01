import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  BsArrowClockwise,
  BsArrowCounterclockwise,
  BsDownload,
  BsImage,
  BsSymmetryVertical,
} from "react-icons/bs";
import Button, { IconButton } from "../../components/admin/Button";
import Field from "../../components/admin/Field";
import PageHeader from "../../components/admin/PageHeader";
import useToast from "../../components/common/useToast";
import useHistory from "../../components/hooks/useHistory";
import FileDrop from "../../components/ui/FileDrop";
import FilterTabs from "../../components/ui/FilterTabs";
import {
  drawEdit,
  FILTERS,
  NO_EDIT,
  PLACES,
  RATIOS,
  readOutput,
  showSize,
  type ImageEdit,
} from "../../features/media/imageEdit";
import "./Media.css";

const PREVIEW_SIDE = 1400;
const MAX_MB = 40;
const FORMATS = {
  "image/jpeg": { label: "JPG", ending: "jpg" },
  "image/webp": { label: "WebP", ending: "webp" },
  "image/png": { label: "PNG (không nén)", ending: "png" },
} as const;
type Format = keyof typeof FORMATS;

const SIDES = [
  { value: 8192, label: "Cỡ gốc" },
  { value: 2048, label: "2048 px" },
  { value: 1200, label: "1200 px" },
  { value: 800, label: "800 px" },
];

const LIGHT = [
  { key: "brightness", label: "Sáng" },
  { key: "contrast", label: "Tương phản" },
  { key: "saturation", label: "Đậm màu" },
] as const;

const TABS = [
  { value: "crop", label: "Cắt" },
  { value: "light", label: "Màu" },
  { value: "text", label: "Chữ" },
  { value: "save", label: "Tải về" },
] as const;

const MOVES: Record<string, [number, number]> = {
  ArrowLeft: [-0.05, 0],
  ArrowRight: [0.05, 0],
  ArrowUp: [0, -0.05],
  ArrowDown: [0, 0.05],
};

const clamp = (value: number) => Math.min(1, Math.max(-1, value));

interface Picture {
  image: HTMLImageElement;
  name: string;
  bytes: number;
}

export default function ImageEditorPage() {
  const [picture, setPicture] = useState<Picture | null>(null);
  const {
    value: edit,
    set,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useHistory<ImageEdit>(NO_EDIT);
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("crop");
  const [comparing, setComparing] = useState(false);
  const [format, setFormat] = useState<Format>("image/jpeg");
  const [quality, setQuality] = useState(85);
  const [side, setSide] = useState(SIDES[0].value);
  const [result, setResult] = useState<Blob | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const { notify, toast } = useToast();

  const change = (part: Partial<ImageEdit>, group = "") =>
    set((current) => ({ ...current, ...part }), group);

  const open = ([file]: File[]) => {
    if (!file.type.startsWith("image/"))
      return notify("File này không phải ảnh", "danger");
    if (file.size > MAX_MB * 1024 * 1024)
      return notify(`Ảnh lớn hơn ${MAX_MB} MB`, "danger");
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      setPicture({ image, name: file.name, bytes: file.size });
      set(NO_EDIT);
      setTab("crop");
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      notify("Không mở được ảnh này", "danger");
    };
    image.src = url;
  };

  // Đổi sang ảnh khác hoặc rời trang thì trả lại bộ nhớ
  useEffect(
    () => () => {
      if (picture) URL.revokeObjectURL(picture.image.src);
    },
    [picture],
  );

  useEffect(() => {
    if (picture && canvas.current)
      drawEdit(
        canvas.current,
        picture.image,
        comparing ? NO_EDIT : edit,
        PREVIEW_SIDE,
      );
  }, [picture, edit, comparing]);

  // Tạo sẵn file để biết dung lượng thật trước khi tải về
  useEffect(() => {
    if (!picture || tab !== "save") return;
    let stopped = false;
    const timer = setTimeout(() => {
      const output = document.createElement("canvas");
      drawEdit(
        output,
        picture.image,
        edit,
        side,
        // JPG không có nền trong suốt, để trống sẽ thành đen
        format === "image/jpeg" ? "#fff" : undefined,
      );
      output.toBlob(
        (blob) => !stopped && setResult(blob),
        format,
        quality / 100,
      );
    }, 250);
    return () => {
      stopped = true;
      clearTimeout(timer);
      setResult(null);
    };
  }, [picture, tab, edit, side, format, quality]);

  const download = () => {
    if (!result || !picture) return;
    const url = URL.createObjectURL(result);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${picture.name.replace(/\.[^.]+$/, "")}-da-sua.${FORMATS[format].ending}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify("Đã lưu thành ảnh mới, ảnh gốc giữ nguyên");
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const from = drag.current;
    if (!from) return;
    const { clientWidth, clientHeight } = event.currentTarget;
    const dx = ((event.clientX - from.x) / clientWidth) * 2;
    const dy = ((event.clientY - from.y) / clientHeight) * 2;
    drag.current = { x: event.clientX, y: event.clientY };
    set(
      (current) => ({
        ...current,
        x: clamp(current.x - dx),
        y: clamp(current.y - dy),
      }),
      "move",
    );
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const move = MOVES[event.key];
    if (!move) return;
    event.preventDefault();
    set(
      (current) => ({
        ...current,
        x: clamp(current.x + move[0]),
        y: clamp(current.y + move[1]),
      }),
      "move",
    );
  };

  const size = picture && {
    width: picture.image.naturalWidth,
    height: picture.image.naturalHeight,
  };
  const output = size && readOutput(size, edit, side);

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title="Sửa ảnh"
        description="Cắt, chỉnh màu, chèn chữ rồi lưu thành ảnh mới. Ảnh không rời khỏi máy bạn."
      >
        {picture && (
          <Button onClick={() => setPicture(null)}>Chọn ảnh khác</Button>
        )}
      </PageHeader>

      {!picture || !size || !output ? (
        <FileDrop
          accept="image/*"
          icon={<BsImage aria-hidden />}
          title="Thả ảnh vào đây"
          hint={`JPG, PNG, WebP, tối đa ${MAX_MB} MB.`}
          button="Chọn ảnh"
          onFiles={open}
        />
      ) : (
        <div className="me-editor">
          <div className="ad-card me-stage">
            <canvas
              ref={canvas}
              tabIndex={0}
              role="img"
              aria-label="Ảnh đang sửa. Dùng phím mũi tên để chọn phần giữ lại."
              onKeyDown={onKeyDown}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                drag.current = { x: event.clientX, y: event.clientY };
              }}
              onPointerMove={onPointerMove}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
            />
            <footer>
              <IconButton label="Hoàn tác" disabled={!canUndo} onClick={undo}>
                <BsArrowCounterclockwise />
              </IconButton>
              <IconButton label="Làm lại" disabled={!canRedo} onClick={redo}>
                <BsArrowClockwise />
              </IconButton>
              <Button
                aria-pressed={comparing}
                onClick={() => setComparing((value) => !value)}
              >
                {comparing ? "Xem bản đã sửa" : "So với ảnh gốc"}
              </Button>
              <small>
                {picture.name}, {size.width} × {size.height}
              </small>
            </footer>
          </div>

          <aside className="ad-card me-tools">
            <FilterTabs
              label="Công cụ"
              options={[...TABS]}
              value={tab}
              onChange={setTab}
            />

            {tab === "crop" && (
              <>
                <FilterTabs
                  label="Tỉ lệ"
                  options={Object.entries(RATIOS).map(([value, { label }]) => ({
                    value,
                    label,
                  }))}
                  value={edit.ratio}
                  onChange={(ratio) =>
                    change({ ratio: ratio as ImageEdit["ratio"], x: 0, y: 0 })
                  }
                />
                <Field
                  label={`Phóng to ${edit.zoom.toFixed(1)} lần`}
                  hint="Kéo trên ảnh để chọn phần giữ lại."
                >
                  {(id) => (
                    <input
                      id={id}
                      type="range"
                      min={1}
                      max={5}
                      step={0.1}
                      value={edit.zoom}
                      onChange={(event) =>
                        change({ zoom: Number(event.target.value) }, "zoom")
                      }
                    />
                  )}
                </Field>
                <div className="me-row">
                  <Button
                    icon={<BsArrowCounterclockwise aria-hidden />}
                    onClick={() => change({ turns: (edit.turns + 3) % 4 })}
                  >
                    Xoay trái
                  </Button>
                  <Button
                    icon={<BsArrowClockwise aria-hidden />}
                    onClick={() => change({ turns: (edit.turns + 1) % 4 })}
                  >
                    Xoay phải
                  </Button>
                  <Button
                    icon={<BsSymmetryVertical aria-hidden />}
                    aria-pressed={edit.flip}
                    onClick={() => change({ flip: !edit.flip })}
                  >
                    Lật
                  </Button>
                </div>
              </>
            )}

            {tab === "light" && (
              <>
                <FilterTabs
                  label="Bộ lọc"
                  options={Object.entries(FILTERS).map(
                    ([value, { label }]) => ({ value, label }),
                  )}
                  value={edit.filter}
                  onChange={(filter) =>
                    change({ filter: filter as ImageEdit["filter"] })
                  }
                />
                {LIGHT.map(({ key, label }) => (
                  <Field key={key} label={`${label} ${edit[key] - 100}`}>
                    {(id) => (
                      <input
                        id={id}
                        type="range"
                        min={0}
                        max={200}
                        value={edit[key]}
                        onChange={(event) =>
                          change({ [key]: Number(event.target.value) }, key)
                        }
                      />
                    )}
                  </Field>
                ))}
                <Button
                  onClick={() =>
                    change({
                      brightness: 100,
                      contrast: 100,
                      saturation: 100,
                      filter: "none",
                    })
                  }
                >
                  Về màu gốc
                </Button>
              </>
            )}

            {tab === "text" && (
              <>
                <Field
                  label="Chữ trên ảnh"
                  hint="Dùng làm tiêu đề hoặc đóng dấu."
                >
                  {(id) => (
                    <input
                      id={id}
                      className="ad-input"
                      maxLength={120}
                      value={edit.text}
                      onChange={(event) =>
                        change({ text: event.target.value }, "text")
                      }
                    />
                  )}
                </Field>
                <FilterTabs
                  label="Vị trí"
                  options={Object.entries(PLACES).map(([value, label]) => ({
                    value,
                    label,
                  }))}
                  value={edit.textPlace}
                  onChange={(textPlace) =>
                    change({ textPlace: textPlace as ImageEdit["textPlace"] })
                  }
                />
                <Field label="Cỡ chữ">
                  {(id) => (
                    <input
                      id={id}
                      type="range"
                      min={2}
                      max={20}
                      step={0.5}
                      value={edit.textSize}
                      onChange={(event) =>
                        change(
                          { textSize: Number(event.target.value) },
                          "textSize",
                        )
                      }
                    />
                  )}
                </Field>
                <Field label="Màu chữ">
                  {(id) => (
                    <input
                      id={id}
                      type="color"
                      value={edit.textColor}
                      onChange={(event) =>
                        change({ textColor: event.target.value }, "textColor")
                      }
                    />
                  )}
                </Field>
              </>
            )}

            {tab === "save" && (
              <>
                <Field label="Loại file">
                  {(id) => (
                    <select
                      id={id}
                      className="ad-input"
                      value={format}
                      onChange={(event) =>
                        setFormat(event.target.value as Format)
                      }
                    >
                      {Object.entries(FORMATS).map(([value, { label }]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
                <Field label="Cạnh dài tối đa">
                  {(id) => (
                    <select
                      id={id}
                      className="ad-input"
                      value={side}
                      onChange={(event) => setSide(Number(event.target.value))}
                    >
                      {SIDES.map(({ value, label }) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
                {format !== "image/png" && (
                  <Field label={`Chất lượng ${quality}%`}>
                    {(id) => (
                      <input
                        id={id}
                        type="range"
                        min={30}
                        max={100}
                        step={5}
                        value={quality}
                        onChange={(event) =>
                          setQuality(Number(event.target.value))
                        }
                      />
                    )}
                  </Field>
                )}
                <p role="status">
                  {output.width} × {output.height}
                  {result
                    ? `, ${showSize(result.size)} (gốc ${showSize(picture.bytes)})`
                    : ", đang tính dung lượng..."}
                </p>
                <Button
                  variant="primary"
                  icon={<BsDownload aria-hidden />}
                  disabled={!result}
                  onClick={download}
                >
                  Tải ảnh về
                </Button>
              </>
            )}
          </aside>
        </div>
      )}
      {toast}
    </div>
  );
}
